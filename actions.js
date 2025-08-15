const AmazonCognitoIdentity = require('amazon-cognito-identity-js');
import AWSMqtt from 'aws-mqtt-client';
const axios = require('axios');
let AWS = require('aws-sdk');
import Vue from 'vue'
      
// these are enviroment variables
      const poolData = {
        UserPoolId : 'us-east-2_xxxxxxxxx',
        ClientId : '34123412341234213421341234',
        region: 'us-east-2'
      };

      export const endpoints = {
        users: '{{{api enpoint}}}'
      }

      const idPool = {
        id: 'pool id'
      }

let userPool;
if (!userPool) {
  userPool = new AmazonCognitoIdentity.CognitoUserPool(poolData);
}


import { 
  ADD_SESSION,
  ADD_IDTOKEN,
  LOGGED_IN,
  IS_CONFIRMED,
  IS_REGISTERED,
  ADD_CURRENT_USER,
  ADD_USER_DETAILS,
  NEEDS_PROFILE_UPDATE,
  UPDATE_PROFILE_DETAILS,
  ADD_MY_STREAM,
  UPDATE_HAS_PROFILE,
  HAS_PROFILE
} from './types/session'

export const actions = {
    isLoggedIn ({ commit }, sessionObj) {
      if (!sessionObj) {
        commit(ADD_SESSION)
        commit(ADD_IDTOKEN)
        commit(LOGGED_IN)
      } else {
        commit(ADD_SESSION, sessionObj.session)
        commit(ADD_IDTOKEN, sessionObj.idToken),
        commit(ADD_CURRENT_USER, sessionObj.sessionUser)
        commit(ADD_USER_DETAILS, sessionObj.userDetails)
      }
    },
    updateRegisterStatus ({ commit, state }, sessionObj) {
      if (sessionObj) {
        if (sessionObj.userRegistered === true) {
          commit(IS_REGISTERED, true)
        }
        if (sessionObj.userConfirmed === true) {
          commit(IS_CONFIRMED, true)
        }
      } else {
        commit(IS_REGISTERED)
        commit(ADD_CURRENT_USER)
        commit(IS_CONFIRMED)
      }
    },
    updateProfile({ commit, state }, profileObj) {
      if (profileObj) {
        console.log(profileObj)
        if(profileObj.exists === true && profileObj.userProfile.length !== []) {
          commit(UPDATE_HAS_PROFILE, true)
          commit(UPDATE_PROFILE_DETAILS, profileObj.userProfile[0])
          commit(NEEDS_PROFILE_UPDATE, false)
        }
      }
    },
    
    // cognito session actions
    signIn ({ commit, state }, {email, password}) {
      return new Promise((resolve, reject) => {
        let userData = {
        Username : email,
        Pool : userPool
      };
      let authenticationData = {
        Username : email,
        Password : password,
      };
      let authenticationDetails = new AmazonCognitoIdentity.AuthenticationDetails(authenticationData);
      let currentUser = new AmazonCognitoIdentity.CognitoUser(userData)
      currentUser.authenticateUser(authenticationDetails, {
        onSuccess: function (result) {
          commit(ADD_CURRENT_USER, currentUser)
            currentUser.getUserAttributes(function(err, result) {
              if (err) {
                  reject(err)
              }
              commit(ADD_USER_DETAILS, result)
              if (state.user.hasProfile === false && state.user.needsProfileUpdate === true  && email) {
                      axios({
                        method: 'post',
                        responseType: 'json',
                        url: `${endpoints.users}?type=getProfile`,
                        headers: {
                        'Content-Type': ' application/json',
                        'Authorization': `${state.user.currentUser.signInUserSession.idToken.jwtToken}`
                        },
                        data: {
                          'email': email
                        }
                      })
                      .then((response) => {
                        if (response.data.exists === true) {
                          commit(LOGGED_IN, true)
                          commit(IS_REGISTERED, true)
                          commit(IS_CONFIRMED, true)
                          commit(UPDATE_HAS_PROFILE, true)
                          commit(UPDATE_PROFILE_DETAILS, response.data.userProfile[0])
                          commit(NEEDS_PROFILE_UPDATE, false)
                          
                          resolve(true)
                        } else {
                          commit(LOGGED_IN, true)
                          commit(IS_REGISTERED, true)
                          commit(IS_CONFIRMED, true)
                          commit(UPDATE_HAS_PROFILE, false)
                          commit(UPDATE_PROFILE_DETAILS)
                          commit(NEEDS_PROFILE_UPDATE, true)
                          resolve(true)
                        }
                      })
                      .catch(e => reject(e))
              }
            });
        },
        onFailure: function(err) {
          reject(err)
        }
      });
      })
    },
    getProfile ({ commit, state}, refresh) {
      if (refresh && refresh === true) {
        commit(NEEDS_PROFILE_UPDATE, true)
      }
      return new Promise(( resolve, reject) => {
        if (state.user.hasProfile === false && state.user.needsProfileUpdate === true && state.user.userDetails && state.user.userDetails && state.user.userDetails.details && state.user.userDetails.details[3].Value) {
                      axios({
                        method: 'post',
                        responseType: 'json',
                        url: `${endpoints.users}?type=getProfile`,
                        headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `${state.user.idToken.value}`
                        },
                        data: {
                          'email': state.user.userDetails.details[3].Value
                        }
                      })
                      .then((response) => {
                        if (response.data.exists === true) {
                          commit(UPDATE_HAS_PROFILE, true)
                          commit(UPDATE_PROFILE_DETAILS, response.data.userProfile[0])
                          commit(NEEDS_PROFILE_UPDATE, false)
                          
                          resolve(true)
                        } else {
                          commit(UPDATE_HAS_PROFILE, false)
                          commit(UPDATE_PROFILE_DETAILS)
                          commit(NEEDS_PROFILE_UPDATE, true)
                          resolve(true)
                        }
                      })
                      .catch(e => reject(e))
        }
      })
    },
    getSession ({ commit, state, dispatch }) {
      return new Promise((resolve, reject) => {
          var cognitoUser = userPool.getCurrentUser();
          if (cognitoUser) {
            cognitoUser.getSession(function(err, session) {
                if (err) {
                  commit(LOGGED_IN)
                  commit(ADD_CURRENT_USER)
                  commit(ADD_IDTOKEN)
                  commit(ADD_SESSION)
                  reject(err)
                }
                commit(LOGGED_IN, true)
                commit(IS_REGISTERED, true)
                commit(IS_CONFIRMED, true)
                commit(ADD_CURRENT_USER, cognitoUser)
                commit(ADD_IDTOKEN, session.idToken.jwtToken)
                commit(ADD_SESSION, session)
                
                cognitoUser.getUserAttributes(async function(err, result) {
                  if (err) {
                    reject(err)
                  }
                  commit(ADD_USER_DETAILS, result)
                 await dispatch('getProfile')
                  AWS.config.credentials = new AWS.CognitoIdentityCredentials({
                  IdentityPoolId: idPool.id,
                  Logins: {
                        [`cognito-idp.us-east-2.amazonaws.com/${poolData.UserPoolId}`]: session.getIdToken().getJwtToken()
                  }
                });
                AWS.config.region = poolData.region;
                AWS.config.credentials.get(() => {
                  const IoT = new AWS.Iot();
                  IoT.attachPrincipalPolicy({
                  policyName: 'default',
                  principal: AWS.config.credentials.identityId
                }, (err, res) => {
                if (err) console.error(err);

                 // lets just connect to an iot stream to recieve some messages
                  const mqttClient = new AWSMqtt({
	                    accessKeyId: AWS.config.credentials.accessKeyId,
                      secretAccessKey: AWS.config.credentials.secretAccessKey,
                      sessionToken: AWS.config.credentials.sessionToken,
                      endpointAddress: '2342342342342342342342',
                      region: 'us-east-2'
                    });
                    mqttClient.on('connect', () => {
                      console.log('connected');
                      if (state.user.profileDetails && state.user.profileDetails.topics && state.user.profileDetails.topics.length > 0) {
                        state.user.profileDetails.topics.map((topic) => {
                          topic.topicId = AWS.config.credentials.accessKeyId
                          if (topic.type === 'profile') {
                            let topicPath = `${topic.topicId}/profile`
                            mqttClient.subscribe(topicPath);
                            console.log(`subscribed to ${topicPath}`);
                          }
                          if (topic.type === 'needs_update') {
                            let topicPath = `${topic.topicId}/needs_update`
                            mqttClient.subscribe(topicPath);
                            console.log(`subscribed to ${topicPath}`);
                          }
                          if (topic.type === 'conversations') {
                            let topicPath = `${topic.topicId}/conversations`
                            mqttClient.subscribe(topicPath);
                            console.log(`subscribed to ${topicPath}`);
                          }
                        })
                      } else {
                        console.log('not subscribed to any topics');
                      }
                    });
                    mqttClient.on('message', (topic, message) => {
	                    console.log(message.toString(), null,topic);
                    })
                    commit(ADD_MY_STREAM, mqttClient)
                });
                });
                AWS.config.credentials.refresh((error) => {
                  if (error) {
                    reject(err)
                  } 
                    else {
                    resolve(true)
                    }
                  
                })
              })
            })
          } else {
            resolve(true);
          }
      })
    },
    signOut ({ commit, state }) {
      return new Promise((resolve) => {
        var cognitoUser = userPool.getCurrentUser();
          commit(ADD_SESSION)
          commit(ADD_IDTOKEN)
          commit(LOGGED_IN)
          commit(IS_REGISTERED)
          commit(IS_CONFIRMED)
          commit(ADD_CURRENT_USER)
          commit(ADD_IDTOKEN)
          commit(ADD_SESSION)
          commit(UPDATE_HAS_PROFILE, false)
          commit(UPDATE_PROFILE_DETAILS)
          commit(NEEDS_PROFILE_UPDATE, true)
          cognitoUser.signOut()
          resolve(true)
      })
    },
    resendCode ({ commit, state }) {
      return new Promise((resolve, reject) => {
        if (currentUser != null) {
          var currentUser = userPool.getCurrentUser();
          currentUser.resendConfirmationCode(function(err, session) {
            if (err) {
              reject(err)
            }
            resolve(true)
          });
        }
      })
    },
    confirm ({ commit, state }, {email, code}) {
      return new Promise((resolve, reject) => {
        let userData = {
          Username : email,
          Pool : userPool
        };
        let currentUser = new AmazonCognitoIdentity.CognitoUser(userData)
        currentUser.confirmRegistration(code, true, (err) => {
          if (err) {
            commit(IS_REGISTERED)
            commit(ADD_CURRENT_USER, currentUser)
            reject(err)
          }
          commit(IS_REGISTERED, true)
          commit(ADD_CURRENT_USER, currentUser)
          commit(IS_CONFIRMED, true)
          resolve(true)
        });
      })
    },
    signUp ({ commit, state }, {email, phone, password}) {
      return new Promise((resolve, reject) => {
        let attributeList = [];
        let dataPhoneNumber = {
          Name : 'phone_number',
          Value : phone
        };
        let attributePhoneNumber = new AmazonCognitoIdentity.CognitoUserAttribute(dataPhoneNumber);
        attributeList.push(attributePhoneNumber);
        userPool.signUp(email, password, attributeList, null, (err, result) => {
          if (err) {
            reject(err)
          }
          commit(IS_REGISTERED, true)
          console.log(result)
          commit(ADD_CURRENT_USER, result)
          resolve(true)
        });
      });
    },
}