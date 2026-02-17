export function register(handlebars) {
  handlebars.registerHelper('uppercase', function (str) {
    return String(str || '').toUpperCase();
  });
}

export default register;
