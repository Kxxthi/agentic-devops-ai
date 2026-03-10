/**
 * Google OAuth Strategy
 * Handles Google OAuth 2.0 authentication
 */

const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/user.model');
const Organization = require('../models/organization.model');
const { generateTokens } = require('./jwt.auth');
const { v4: uuidv4 } = require('uuid');

/**
 * Configure Google OAuth Strategy
 */
function configureGoogleStrategy() {
  const googleClientID = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL = process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback';

  if (!googleClientID || !googleClientSecret) {
    console.warn('⚠️  Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables.');
    return null;
  }

  return new GoogleStrategy(
    {
      clientID: googleClientID,
      clientSecret: googleClientSecret,
      callbackURL,
      passReqToCallback: true
    },
    async (req, accessToken, refreshToken, profile, done) => {
      try {
        // Find or create user
        let user = await User.findOne({ 'oauth.google.id': profile.id });

        if (!user) {
          // Check if user exists with same email
          const email = profile.emails?.[0]?.value;
          if (email) {
            user = await User.findOne({ email });
            if (user) {
              // Link Google account to existing user
              user.oauth = {
                google: {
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
            email: email || `${profile.id}@google.local`,
            name: profile.displayName,
            avatar: profile.photos?.[0]?.value,
            role: 'admin',
            organization: organization._id,
            authProvider: 'google',
            isActive: true,
            emailVerified: true,
            oauth: {
              google: {
                id: profile.id,
                accessToken,
                refreshToken
              }
            }
          });
        } else {
          // Update tokens
          user.oauth.google = {
            ...user.oauth.google,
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

/**
 * Serialize user for session
 */
passport.serializeUser((user, done) => {
  done(null, user.id);
});

/**
 * Deserialize user from session
 */
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = {
  configureGoogleStrategy,
  passport
};
