/**
 * Microsoft OAuth Strategy
 * Handles Microsoft Azure AD OAuth 2.0 authentication
 */

const passport = require('passport');
const MicrosoftStrategy = require('passport-microsoft').Strategy;
const User = require('../models/user.model');
const Organization = require('../models/organization.model');
const { generateTokens } = require('./jwt.auth');
const { v4: uuidv4 } = require('uuid');

/**
 * Configure Microsoft OAuth Strategy
 */
function configureMicrosoftStrategy() {
  const microsoftClientID = process.env.MICROSOFT_CLIENT_ID;
  const microsoftClientSecret = process.env.MICROSOFT_CLIENT_SECRET;
  const callbackURL = process.env.MICROSOFT_CALLBACK_URL || '/auth/microsoft/callback';
  const tenantId = process.env.MICROSOFT_TENANT_ID || 'common';

  if (!microsoftClientID || !microsoftClientSecret) {
    console.warn('⚠️  Microsoft OAuth not configured. Set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET environment variables.');
    return null;
  }

  return new MicrosoftStrategy(
    {
      clientID: microsoftClientID,
      clientSecret: microsoftClientSecret,
      callbackURL,
      tenant: tenantId,
      scope: ['user.read'],
      passReqToCallback: true
    },
    async (req, accessToken, refreshToken, profile, done) => {
      try {
        // Find or create user
        let user = await User.findOne({ 'oauth.microsoft.id': profile.id });

        if (!user) {
          // Check if user exists with same email
          const email = profile.emails?.[0]?.value;
          if (email) {
            user = await User.findOne({ email });
            if (user) {
              // Link Microsoft account to existing user
              user.oauth = {
                microsoft: {
                  id: profile.id,
                  accessToken,
                  refreshToken
                }
              };
              await user.save();
              return done(null, user);
            }
          }

          // Create new user with personal organization
          const organization = await Organization.create({
            name: `${profile.displayName}'s Organization`,
            slug: `org-${uuidv4().slice(0, 8)}`,
            plan: 'free',
            status: 'trial'
          });

          user = await User.create({
            email: email || `${profile.id}@microsoft.local`,
            name: profile.displayName,
            avatar: profile.photos?.[0]?.value,
            role: 'admin',
            organization: organization._id,
            authProvider: 'microsoft',
            isActive: true,
            emailVerified: true,
            oauth: {
              microsoft: {
                id: profile.id,
                accessToken,
                refreshToken
              }
            }
          });
        } else {
          // Update tokens
          user.oauth.microsoft = {
            ...user.oauth.microsoft,
            accessToken,
            refreshToken
          };
          await user.save();
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  );
}

module.exports = {
  configureMicrosoftStrategy
};
