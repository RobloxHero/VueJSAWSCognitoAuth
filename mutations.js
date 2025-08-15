import { 
  ADD_SESSION,
  ADD_IDTOKEN,
  LOGGED_IN,
  ADD_MY_STREAM,
  IS_CONFIRMED,
  IS_REGISTERED,
  ADD_CURRENT_USER,
  ADD_USER_DETAILS,
  NEEDS_PROFILE_UPDATE,
  UPDATE_PROFILE_DETAILS,
  UPDATE_HAS_PROFILE,
  HAS_PROFILE
} from './types/session'


export const mutations = {
    [ADD_SESSION] (state, newSession) {
      let session = newSession || {};
      state.user.session = { ...state.user.session,  ...session}
    },
    [UPDATE_PROFILE_DETAILS] (state, userProfile) {
      let profileDetails = userProfile || {};
      state.user.profileDetails = { ...state.user.profileDetails,  ...profileDetails}
    },
    [ADD_USER_DETAILS] (state, newDetails) {
      let details = newDetails || null;
      state.user.userDetails = {...state.user.userDetails, details}
    },
    [ADD_MY_STREAM] (state, newStream) {
      let stream = newStream || null;
      state.user.myStream = {...state.user.myStream, ...stream}
    },
    [ADD_CURRENT_USER] (state, newUser) {
      let currentUser = newUser || {};
      state.user.currentUser = { ...state.user.currentUser,  ...currentUser}
    },
    [ADD_IDTOKEN] (state, token) {
      let value = token || null;
      state.user.idToken = { ...state.user.idToken, value }
    },
    [LOGGED_IN] (state, bool) {
      let b = bool || false;
      state.user.loggedIn = b
    },
    [UPDATE_HAS_PROFILE] (state, bool) {
      let b = bool || false;
      state.user.hasProfile = b
    },
    [NEEDS_PROFILE_UPDATE] (state, bool) {
      let b = bool || false;
      state.user.needsProfileUpdate = b
    },
    [IS_REGISTERED] (state, bool) {
      let b = bool || false;
      state.user.isRegistered = b
    },
    [IS_CONFIRMED] (state, bool) {
      let b = bool || false;
      state.user.isConfirmed = b
    },
    [HAS_PROFILE] (state, bool) {
      let b = bool || false;
      state.user.hasProfile = b
    }
}