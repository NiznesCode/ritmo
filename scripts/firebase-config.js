// Only public Firebase web identifiers are included in client builds.
export function firebaseConfigScript(input = process.env.RITMO_FIREBASE_CONFIG) {
  let firebase = null;
  if (input) {
    const config = JSON.parse(input);
    const keys = ['apiKey','authDomain','projectId','appId'];
    if (!config || keys.some(key => typeof config[key] !== 'string' || !config[key].trim()))
      throw new Error('RITMO_FIREBASE_CONFIG requiere apiKey, authDomain, projectId y appId.');
    firebase = Object.fromEntries(keys.map(key => [key,config[key]]));
  }
  return 'window.RitmoConfig = Object.freeze('+JSON.stringify({firebase}).replace(/</g,'\\u003c')+');\n';
}
