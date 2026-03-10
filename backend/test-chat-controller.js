// Test script to verify chat controller loads correctly
const path = require('path');

console.log('Testing chat controller loading...');

try {
  const ctrl = require('./src/controllers/chat.controller');
  console.log('Exports:', Object.keys(ctrl));
  console.log('createSession:', ctrl.createSession);
  console.log('createSession type:', typeof ctrl.createSession);
  
  if (ctrl.createSession === undefined) {
    console.error('ERROR: createSession is undefined!');
    process.exit(1);
  } else {
    console.log('SUCCESS: createSession is defined');
  }
} catch (error) {
  console.error('ERROR loading controller:', error.message);
  process.exit(1);
}
