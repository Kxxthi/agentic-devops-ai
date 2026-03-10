import { useState } from "react";
import { motion } from "framer-motion";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { 
  Building2, 
  Users, 
  Shield, 
  Bell, 
  Key, 
  Globe, 
  Mail, 
  MapPin,
  Save,
  Plus,
  Trash2,
  Edit,
  Copy,
  Check,
  ExternalLink,
  GitBranch,
  Github,
  AlertCircle,
  RefreshCw,
  Settings as SettingsIcon,
  Database,
  Lock,
  Eye,
  EyeOff,
  MoreVertical,
  Search,
  Clock
} from "lucide-react";

// Tab Components
function TabButton({ active, onClick, children, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
        active 
          ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' 
          : 'text-slate-400 hover:bg-slate-700 hover:text-slate-200'
      }`}
    >
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
}

// Toggle Switch Component
function ToggleSwitch({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
        checked ? 'bg-green-500' : 'bg-slate-300'
      }`}
      role="switch"
      aria-checked={checked}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

// Organization Profile Section
function OrganizationProfile({ organization, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(organization);

  const handleSave = () => {
    onUpdate(formData);
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card title="Organization Profile" icon={<Building2 size={20} className="text-indigo-400" />}>
        <div className="space-y-6">
          {/* Logo & Basic Info */}
          <div className="flex items-start gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-3xl font-bold">
                {organization.name.charAt(0)}
              </div>
              {isEditing && (
                <button className="absolute bottom-0 right-0 p-2 bg-slate-700 rounded-xl shadow-lg border border-slate-600">
                  <Edit size={14} className="text-slate-300" />
                </button>
              )}
            </div>
            
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={isEditing ? formData.name : organization.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!isEditing}
                  className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:text-slate-400"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  value={isEditing ? formData.description : organization.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  disabled={!isEditing}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:text-slate-400 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-700">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <Mail size={16} className="text-slate-500" />
                Email
              </label>
              <input
                type="email"
                value={organization.email}
                disabled={!isEditing}
                className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:text-slate-400"
              />
            </div>
            
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <Globe size={16} className="text-slate-500" />
                Website
              </label>
              <input
                type="url"
                value={organization.website}
                disabled={!isEditing}
                className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:text-slate-400"
              />
            </div>
            
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <MapPin size={16} className="text-slate-500" />
                Location
              </label>
              <input
                type="text"
                value={organization.location}
                disabled={!isEditing}
                className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:text-slate-400"
              />
            </div>
            
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <GitBranch size={16} className="text-slate-500" />
                Default Branch
              </label>
              <select
                value={organization.defaultBranch}
                disabled={!isEditing}
                className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:text-slate-400"
              >
                <option value="main">main</option>
                <option value="master">master</option>
                <option value="develop">develop</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 text-slate-400 hover:bg-slate-700 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors"
              >
                <Edit size={18} />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Team Members Section
function TeamMembers({ members }) {
  const [searchTerm, setSearchTerm] = useState("");
  
  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <Card title="Team Members" icon={<Users size={20} className="text-indigo-400" />}>
        <div className="space-y-4">
          {/* Search & Add */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-xl text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors">
              <Plus size={18} />
              Invite
            </button>
          </div>

          {/* Members List */}
          <div className="divide-y divide-slate-700">
            {filteredMembers.map((member, index) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-medium">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-slate-200">{member.name}</h4>
                      {member.role === 'owner' && (
                        <Badge type="primary" label="Owner" />
                      )}
                    </div>
                    <p className="text-sm text-slate-400">{member.email}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <select
                    defaultValue={member.role}
                    className="px-3 py-1.5 bg-slate-700/50 border border-slate-600 rounded-lg text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="owner">Owner</option>
                    <option value="admin">Admin</option>
                    <option value="member">Member</option>
                    <option value="viewer">Viewer</option>
                  </select>
                  <button className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
                    <MoreVertical size={18} className="text-slate-500" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-sm text-slate-400">
            {members.length} members • {members.filter(m => m.role === 'owner').length} owner
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Integrations Section
function Integrations({ integrations }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card title="Integrations" icon={<GitBranch size={20} className="text-indigo-500" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {integrations.map((integration, index) => (
            <motion.div
              key={integration.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-xl border ${
                integration.connected 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    integration.connected ? 'bg-green-100' : 'bg-slate-100'
                  }`}>
                    {integration.icon}
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-800">{integration.name}</h4>
                    <p className="text-sm text-slate-500">{integration.description}</p>
                  </div>
                </div>
                {integration.connected ? (
                  <Badge type="success" label="Connected" />
                ) : (
                  <Badge type="secondary" label="Not connected" />
                )}
              </div>
              
              <div className="mt-4 flex items-center justify-between">
                {integration.connected ? (
                  <>
                    <span className="text-sm text-slate-500">
                      {integration.lastSync}
                    </span>
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-green-100 rounded-lg transition-colors">
                        <RefreshCw size={16} className="text-green-600" />
                      </button>
                      <button className="p-2 hover:bg-red-100 rounded-lg transition-colors">
                        <Trash2 size={16} className="text-red-600" />
                      </button>
                    </div>
                  </>
                ) : (
                  <button className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors">
                    <Plus size={16} />
                    Connect
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}

// API Keys Section
function APIKeys({ apiKeys }) {
  const [showKey, setShowKey] = useState(null);
  const [copied, setCopied] = useState(null);

  const copyToClipboard = (key, id) => {
    navigator.clipboard.writeText(key);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <Card title="API Keys" icon={<Key size={20} className="text-indigo-500" />}>
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Manage API keys for programmatic access to your organization.
          </p>
          
          <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors">
            <Plus size={18} />
            Generate New Key
          </button>

          <div className="divide-y divide-slate-100">
            {apiKeys.map((apiKey) => (
              <div key={apiKey.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-slate-800">{apiKey.name}</h4>
                    <p className="text-sm text-slate-500 mt-1">Created {apiKey.created}</p>
                  </div>
                  <button className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={18} className="text-red-500" />
                  </button>
                </div>
                
                <div className="mt-3 flex items-center gap-2">
                  <code className="flex-1 px-4 py-2 bg-slate-100 rounded-lg font-mono text-sm text-slate-600">
                    {showKey === apiKey.id ? apiKey.key : '••••••••••••••••••••••••••••••••'}
                  </code>
                  <button
                    onClick={() => setShowKey(showKey === apiKey.id ? null : apiKey.id)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    {showKey === apiKey.id ? <EyeOff size={18} className="text-slate-500" /> : <Eye size={18} className="text-slate-500" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(apiKey.key, apiKey.id)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    {copied === apiKey.id ? <Check size={18} className="text-green-500" /> : <Copy size={18} className="text-slate-500" />}
                  </button>
                </div>
                
                <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
                  <span>Last used: {apiKey.lastUsed}</span>
                  <span>•</span>
                  <span>Expires: {apiKey.expires}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Security Section - Fixed with working toggles
function SecuritySettings() {
  const [settings, setSettings] = useState({
    twoFactor: true,
    sso: false,
    sessionTimeout: "60"
  });

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card title="Security" icon={<Shield size={20} className="text-indigo-500" />}>
        <div className="space-y-4">
          {/* Two-Factor Authentication */}
          <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <Lock size={24} className="text-green-600" />
              </div>
              <div>
                <h4 className="font-medium text-slate-800">Two-Factor Authentication</h4>
                <p className="text-sm text-slate-500">Add an extra layer of security to your account</p>
              </div>
            </div>
            <ToggleSwitch 
              checked={settings.twoFactor} 
              onChange={() => toggleSetting('twoFactor')} 
            />
          </div>

          {/* SSO */}
          <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Globe size={24} className="text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-slate-800">Single Sign-On (SSO)</h4>
                <p className="text-sm text-slate-500">Allow members to sign in with your identity provider</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              Configure
            </button>
          </div>

          {/* Session Timeout */}
          <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-xl">
                <Clock size={24} className="text-purple-600" />
              </div>
              <div>
                <h4 className="font-medium text-slate-800">Session Timeout</h4>
                <p className="text-sm text-slate-500">Automatically log out after inactivity</p>
              </div>
            </div>
            <select
              value={settings.sessionTimeout}
              onChange={(e) => setSettings({ ...settings, sessionTimeout: e.target.value })}
              className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="240">4 hours</option>
              <option value="480">8 hours</option>
            </select>
          </div>

          {/* IP Allowlist */}
          <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-xl">
                <Shield size={24} className="text-amber-600" />
              </div>
              <div>
                <h4 className="font-medium text-slate-800">IP Allowlist</h4>
                <p className="text-sm text-slate-500">Restrict access to specific IP addresses</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              Configure
            </button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Notifications Section
function NotificationSettings() {
  const [settings, setSettings] = useState({
    pipeline: { email: true, push: true },
    failure: { email: true, push: true },
    deployment: { email: true, push: false },
    automation: { email: false, push: true },
    team: { email: true, push: false },
    billing: { email: true, push: false },
  });

  const notificationTypes = [
    { id: 'pipeline', label: 'Pipeline Status', description: 'Get notified when pipelines complete', icon: GitBranch },
    { id: 'failure', label: 'Failures', description: 'Alerts when builds or deployments fail', icon: AlertCircle },
    { id: 'deployment', label: 'Deployments', description: 'Updates on deployment progress', icon: ExternalLink },
    { id: 'automation', label: 'Automation', description: 'Automation execution notifications', icon: RefreshCw },
    { id: 'team', label: 'Team Activity', description: 'When team members join or leave', icon: Users },
    { id: 'billing', label: 'Billing', description: 'Payment and subscription updates', icon: Building2 },
  ];

  const toggleNotification = (id, type) => {
    setSettings(prev => ({
      ...prev,
      [id]: { ...prev[id], [type]: !prev[id][type] }
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <Card title="Notifications" icon={<Bell size={20} className="text-indigo-500" />}>
        <div className="space-y-4">
          {notificationTypes.map((type) => (
            <div key={type.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <type.icon size={20} className="text-slate-600" />
                </div>
                <div>
                  <h4 className="font-medium text-slate-800">{type.label}</h4>
                  <p className="text-sm text-slate-500">{type.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input 
                    type="checkbox" 
                    checked={settings[type.id]?.email}
                    onChange={() => toggleNotification(type.id, 'email')}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-500 focus:ring-indigo-500" 
                  />
                  Email
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input 
                    type="checkbox" 
                    checked={settings[type.id]?.push}
                    onChange={() => toggleNotification(type.id, 'push')}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-500 focus:ring-indigo-500" 
                  />
                  Push
                </label>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}

// Danger Zone
function DangerZone() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
    >
      <Card title="Danger Zone" icon={<AlertCircle size={20} className="text-red-500" />}>
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
          <h4 className="font-medium text-red-800">Delete Organization</h4>
          <p className="text-sm text-red-600 mt-1">
            Once you delete an organization, there is no going back. Please be certain.
          </p>
          <button className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors">
            Delete Organization
          </button>
        </div>
      </Card>
    </motion.div>
  );
}

// Main Settings Component
function Settings() {
  const [activeTab, setActiveTab] = useState("profile");

  // Mock data
  const organization = {
    name: "Acme Corp",
    description: "Leading DevOps automation platform for modern teams",
    email: "admin@acme.corp",
    website: "https://acme.corp",
    location: "San Francisco, CA",
    defaultBranch: "main"
  };

  const members = [
    { id: 1, name: "John Doe", email: "john@acme.corp", role: "owner" },
    { id: 2, name: "Jane Smith", email: "jane@acme.corp", role: "admin" },
    { id: 3, name: "Bob Wilson", email: "bob@acme.corp", role: "member" },
    { id: 4, name: "Alice Brown", email: "alice@acme.corp", role: "member" },
    { id: 5, name: "Charlie Davis", email: "charlie@acme.corp", role: "viewer" },
  ];

  const integrations = [
    { 
      id: 1, 
      name: "GitHub", 
      description: "Repository and CI/CD integration",
      connected: true, 
      lastSync: "2 minutes ago",
      icon: <Github size={20} className="text-slate-700" />
    },
    { 
      id: 2, 
      name: "GitLab", 
      description: "Repository and CI/CD integration",
      connected: false, 
      lastSync: null,
      icon: <GitBranch size={20} className="text-orange-600" />
    },
    { 
      id: 3, 
      name: "Jenkins", 
      description: "Build automation server",
      connected: true, 
      lastSync: "1 hour ago",
      icon: <SettingsIcon size={20} className="text-red-500" />
    },
    { 
      id: 4, 
      name: "Azure DevOps", 
      description: "Microsoft CI/CD platform",
      connected: false, 
      lastSync: null,
      icon: <Globe size={20} className="text-blue-600" />
    },
    { 
      id: 5, 
      name: "Kubernetes", 
      description: "Container orchestration",
      connected: true, 
      lastSync: "5 minutes ago",
      icon: <Database size={20} className="text-blue-500" />
    },
    { 
      id: 6, 
      name: "AWS", 
      description: "Cloud infrastructure",
      connected: false, 
      lastSync: null,
      icon: <Globe size={20} className="text-amber-500" />
    },
  ];

  const apiKeys = [
    { id: 1, name: "Production API Key", key: "do_prod_1234567890abcdefghijklmnop", created: "Jan 15, 2024", lastUsed: "2 hours ago", expires: "Jan 15, 2025" },
    { id: 2, name: "Development API Key", key: "do_dev_abcdefghijklmnopqrstuvwxyz", created: "Feb 1, 2024", lastUsed: "5 minutes ago", expires: "Feb 1, 2025" },
  ];

  const tabs = [
    { id: "profile", label: "Profile", icon: Building2 },
    { id: "team", label: "Team", icon: Users },
    { id: "integrations", label: "Integrations", icon: GitBranch },
    { id: "api", label: "API Keys", icon: Key },
    { id: "security", label: "Security", icon: Shield },
    { id: "notifications", label: "Notifications", icon: Bell },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-slate-800">Organization Settings</h1>
        <p className="text-slate-500 mt-1">Manage your organization settings and preferences</p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-2 pb-4 border-b border-slate-200"
      >
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            active={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            icon={tab.icon}
          >
            {tab.label}
          </TabButton>
        ))}
      </motion.div>

      {/* Content */}
      <div className="space-y-6">
        {activeTab === "profile" && (
          <OrganizationProfile 
            organization={organization} 
            onUpdate={(data) => console.log("Updated:", data)} 
          />
        )}
        
        {activeTab === "team" && (
          <TeamMembers members={members} />
        )}
        
        {activeTab === "integrations" && (
          <Integrations integrations={integrations} />
        )}
        
        {activeTab === "api" && (
          <APIKeys apiKeys={apiKeys} />
        )}
        
        {activeTab === "security" && (
          <SecuritySettings />
        )}
        
        {activeTab === "notifications" && (
          <NotificationSettings />
        )}
      </div>

      {/* Danger Zone */}
      {activeTab === "profile" && (
        <DangerZone />
      )}
    </div>
  );
}

export default Settings;
