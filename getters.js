
export const getters = {
    loginStatus: state => {
      return state.user.loggedIn
    },
    hasProfile: state => {
      return state.user.hasProfile
    },
    getToken: state => {
      return state.user.idToken
    },
    getProfileDetails: state => {
      return state.user.profileDetails
    },
    needsProfileUpdate: state => {
      return state.user.needsProfileUpdate
    },
    isConfirmed: state => {
      return state.user.isConfirmed
    },
    isRegistered: state => {
      return state.user.isRegistered
    },
    getCurrentUser: state => {
      if (state.user.currentUser && state.user.currentUser.value) {
        return state.user.currentUser.value
      } else {
        return state.user.currentUser
      }
    },
    getUserDetails: state => {
      if(state.user.userDetails !== null && state.user.userDetails.details) {
        let userDetails = {}
        state.user.userDetails.details.map(({Name, Value}) => {
          userDetails[Name] = Value
        })
        return userDetails
      }
    }
}