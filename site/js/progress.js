export const key='world-archive-v1'
export function read(){
  try{
    const state=JSON.parse(localStorage.getItem(key))
    if(state && Array.isArray(state.visited) && state.positions) return state
  }catch{}
  return {visited:[],positions:{},last:null}
}
export function save(state){
  try {localStorage.setItem(key,JSON.stringify(state))}catch{}
}
