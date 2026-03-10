/**
 * Run Command Tool
 * Executes shell commands on configured infrastructure
 */

const { exec } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const config = require('../../config');

module.exports = {
  name: 'run_command',
  description: 'Execute shell commands on configured infrastructure. Use this to run diagnostic commands, check status, or perform maintenance tasks. Requires proper authorization.',
  category: 'infrastructure',
  requiresApproval: true,
  retryable: false,
  timeout: 120000,
  parameters: {
    type: 'object',
    properties: {
      command: {
        type: 'string',
        description: 'The shell command to execute'
      },
      target: {
        type: 'string',
        enum: ['local', 'remote', 'container'],
        description: 'Where to execute the command'
      },
      host: {
        type: 'string',
        description: 'Remote host (if target is remote)'
      },
      workingDir: {
        type: 'string',
        description: 'Working directory for the command'
      },
      env: {
        type: 'object',
        description: 'Environment variables'
      },
      timeout: {
        type: 'number',
        description: 'Command timeout in milliseconds'
      }
    },
    required: ['command', 'target']
  },

  /**
   * Execute the run command tool
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Command execution result
   */
  async execute(params, context) {
    const { command, target, host, workingDir, env, timeout } = params;
    
    console.log(`⚡ Running command on ${target}: ${command}`);

    // Security check - validate command
    const securityCheck = this.validateCommand(command);
    if (!securityCheck.valid) {
      return {
        success: false,
        message: `Command blocked by security policy: ${securityCheck.reason}`,
        output: '',
        exitCode: -1
      };
    }

    try {
      let result;

      switch (target) {
        case 'local':
          result = await this.runLocalCommand(command, workingDir, env, timeout);
          break;

        case 'remote':
          result = await this.runRemoteCommand(command, host, workingDir, env, timeout);
          break;

        case 'container':
          result = await this.runContainerCommand(command, host, workingDir, env, timeout);
          break;

        default:
          throw new Error(`Unsupported target: ${target}`);
      }

      return {
        success: result.exitCode === 0,
        output: result.stdout,
        error: result.stderr,
        exitCode: result.exitCode,
        duration: result.duration
      };
    } catch (error) {
      console.error('Run command tool error:', error);
      return {
        success: false,
        message: `Command execution failed: ${error.message}`,
        output: '',
        exitCode: -1
      };
    }
  },

  /**
   * Validate command for security
   */
  validateCommand(command) {
    // Block dangerous commands
    const blockedPatterns = [
      /rm\s+-rf\s+\//,           // Recursive delete root
      /dd\s+if=/,                // Direct disk write
      /mkfs/,                    // Format filesystem
      /:(){ :|:& };:/,          // Fork bomb
      /curl.*\|\s*sh/,           // Pipe to shell
      /wget.*\|\s*sh/,           // Wget pipe to shell
      />\s*\/dev\/sd/,           // Direct disk write
      /chmod\s+777/,             // World writable
      /chown\s+-R/,              // Recursive chown
    ];

    for (const pattern of blockedPatterns) {
      if (pattern.test(command)) {
        return { valid: false, reason: `Command matches blocked pattern: ${pattern}` };
      }
    }

    // Allowlist specific commands
    const allowedCommands = [
      'git', 'docker', 'kubectl', 'helm', 'npm', 'yarn', 'node',
      'python', 'pip', 'ls', 'cat', 'grep', 'awk', 'sed', 'curl',
      'wget', 'ssh', 'scp', 'rsync', 'tar', 'zip', 'unzip',
      'systemctl', 'service', 'ps', 'top', 'df', 'du', 'netstat',
      'ping', 'traceroute', 'nslookup', 'dig', 'env', 'echo'
    ];

    const commandBase = command.split(' ')[0].replace(/^\.\//, '');
    if (!allowedCommands.includes(commandBase)) {
      // Allow custom commands if they start with allowed directories
      const allowedDirs = ['/app/', '/home/', '/var/app/'];
      const isInAllowedDir = allowedDirs.some(dir => command.includes(dir));
      if (!isInAllowedDir) {
        return { valid: false, reason: `Command not in allowlist: ${commandBase}` };
      }
    }

    return { valid: true };
  },

  /**
   * Run command locally
   */
  runLocalCommand(command, workingDir, env, timeout = 30000) {
    return new Promise((resolve) => {
      const startTime = Date.now();
      
      const options = {
        cwd: workingDir || process.cwd(),
        env: { ...process.env, ...env },
        timeout,
        maxBuffer: 10 * 1024 * 1024 // 10MB
      };

      exec(command, options, (error, stdout, stderr) => {
        const duration = Date.now() - startTime;
        
        resolve({
          stdout: stdout.toString(),
          stderr: stderr.toString(),
          exitCode: error?.code || 0,
          duration
        });
      });
    });
  },

  /**
   * Run command on remote host via SSH
   */
  runRemoteCommand(command, host, workingDir, env, timeout = 30000) {
    const sshKey = config.infrastructure?.sshKey || '~/.ssh/id_rsa';
    const sshUser = config.infrastructure?.sshUser || 'root';
    
    const sshCommand = [
      'ssh',
      '-i', sshKey,
      '-o', 'StrictHostKeyChecking=no',
      '-o', 'ConnectTimeout=30',
      `${sshUser}@${host}`,
      workingDir ? `cd ${workingDir} && ${command}` : command
    ].join(' ');

    return this.runLocalCommand(sshCommand, null, env, timeout);
  },

  /**
   * Run command in container
   */
  runContainerCommand(command, containerId, workingDir, env, timeout = 30000) {
    const dockerCommand = `docker exec ${containerId} sh -c "${command.replace(/"/g, '\\"')}"`;
    return this.runLocalCommand(dockerCommand, workingDir, env, timeout);
  }
};
