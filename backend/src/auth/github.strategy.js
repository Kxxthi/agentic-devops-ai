/**
 * GitHub OAuth Strategy
 * Handles GitHub OAuth authentication
 */

const GitHubStrategy = require('passport-github2').Strategy;
const passport = require('passport');
const config = require('../config');
const { v4: uuidv4 } = require('uuid');

/**
 * Configure GitHub OAuth Strategy
 * @param {Object} User - User model
 * @param {Object} Organization - Organization model
 */
function configureGitHubStrategy(User, Organization) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: config.oauth.github.clientId,
        clientSecret: config.oauth.github.clientSecret,
        callbackURL: config.oauth.github.callbackUrl,
        scope: ['user:email', 'read:user']
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Find or create user
          let user = await User.findOne({ 'github.id': profile.id });

          if (user) {
            // Update GitHub tokens
            user.github = {
              id: profile.id,
              accessToken,
              refreshToken,
              username: profile.username,
              profileUrl: profile.profileUrl
            };
            await user.save();
            return done(null, user);
          }

          // Check if user exists with same email
          const email = profile.emails?.[0]?.value;
          if (email) {
            user = await User.findOne({ email });
            if (user) {
              // Link GitHub account
              user.github = {
                id: profile.id,
                accessToken,
                refreshToken,
                username: profile.username,
                profileUrl: profile.profileUrl
              };
              await user.save();
              return done(null, user);
            }
          }

          // Create new user with default organization
          let organization;
          
          // Check if there's a default organization or create one
          const existingOrgs = await Organization.countDocuments();
          if (existingOrgs === 0) {
            organization = await Organization.create({
              name: `${profile.displayName || profile.username}'s Organization`,
              slug: profile.username || `org-${uuidv4().slice(0, 8)}`,
              plan: 'free',
              status: 'active'
            });
          } else {
            // For new users without org, create a personal org
            organization = await Organization.create({
              name: `${profile.displayName || profile.username}'s Organization`,
              slug: `${profile.username}-${uuidv4().slice(0, 8)}`.toLowerCase(),
              plan: 'free',
              status: 'active'
            });
          }

          // Create new user
          user = await User.create({
            email: email || `${profile.username}@github.com`,
            name: profile.displayName || profile.username,
            avatar: profile.photos?.[0]?.value,
            role: 'developer',
            organization: organization._id,
            authProvider: 'github',
            github: {
              id: profile.id,
              accessToken,
              refreshToken,
              username: profile.username,
              profileUrl: profile.profileUrl
            },
            emailVerified: true,
            isActive: true
          });

          return done(null, user);
        } catch (error) {
          console.error('GitHub OAuth error:', error);
          return done(error, null);
        }
      }
    )
  );
}

/**
 * Serialize user for session
 */
passport.serializeUser((user, done) => {
  done(null, user._id);
});

/**
 * Deserialize user from session
 */
passport.deserializeUser(async (id, done) => {
  try {
    const User = require('../models/user.model');
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = {
  configureGitHubStrategy,
  passport
};
