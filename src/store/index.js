import Vue from 'vue';
import Vuex from 'vuex';

import logger from "./modules/logger"
import modal from "./modules/modal"
import teacher from "./modules/teacher"
import data from "@/utils/data.json"
import solution from "@/utils/solution.json"
import { applyRandomColors, generateWordSoup } from "@/utils/wordSoup"

Vue.use(Vuex);

export function createStore() {
    return new Vuex.Store({
        state: () => ({
            alphabet: data.sopita,
            palabras: applyRandomColors(solution.palabras)
        }),
        getters: {
            getAlphabet: state => state.alphabet,
            getPalabras: state => state.palabras,
            getPalabrasCount: state => state.palabras.length
        },
        mutations: {
            updateAlphabet(state, alteredState) {
                state.alphabet = alteredState;
            },
            updatePalabras(state, palabras) {
                state.palabras = palabras;
            },
            resetToDefault(state) {
                state.alphabet = data.sopita;
                state.palabras = applyRandomColors(solution.palabras);
            }
        },
        actions: {
            updateAlphabet(context, alteredState) {
                context.commit('updateAlphabet', alteredState);
            },
            generateCustomPuzzle({ commit }, words) {
                const result = generateWordSoup(words);
                if (result) {
                    commit('updateAlphabet', result.sopita);
                    commit('updatePalabras', result.palabras);
                    return true;
                }
                return false;
            },
            resetToDefault({ commit }) {
                commit('resetToDefault');
            }
        },
        modules: {
            logger,
            modal,
            teacher
        },
    });
}

const store = createStore();

export default store;
