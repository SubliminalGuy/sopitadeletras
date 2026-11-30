export default {
    
    state: () => ({
        isLogging: false,
        collectedKeys: [],
        fundstueckCount: 0,
        foundWordIds: []
    }),
    
    getters: {
        getLoggerStatus: function (state) {
            return state.isLogging;
        },
    
        getCollectedKeys: function (state) {
            return state.collectedKeys
        },
        getFundstueckCount: function (state) {
            return state.fundstueckCount
        },
        getFoundWordIds: function (state) {
            return state.foundWordIds
        }
    },
    
    mutations: { 
        startLog: function (state) {
            state.isLogging = true
        },
        stopLog: function (state) {   
            state.isLogging = false
        },
        updateCollectedKeys: function (state, id) {
            state.collectedKeys.push(id)
        },
        emptyArray: function (state) {
            state.collectedKeys.length = 0
        },
        // `id` identifies the found word; a word that was already found is not counted again
        updateFundstueckCount: function (state, id) {
            if (id !== undefined) {
                if (state.foundWordIds.includes(id)) return
                state.foundWordIds.push(id)
            }
            state.fundstueckCount = state.fundstueckCount + 1
        },
        deleteFundstueckCount: function (state) {
            state.fundstueckCount = 0
            state.foundWordIds = []
        }
    },
    
    actions: {
        startLogging: function(context) {
            context.commit('startLog')
        },
        stopLogging: function(context) {
            context.commit('stopLog');  
        },
        updateCollectedKeys: function(context, id) {
            context.commit('updateCollectedKeys', id);  
        },
        emptyArray: function(context) {
            context.commit('emptyArray')
        },
        updateFundstueckCount: function(context, id) {
            context.commit('updateFundstueckCount', id)
        },
        deleteFundstueckCount: function(context) {
            context.commit('deleteFundstueckCount')
        }
    }
}