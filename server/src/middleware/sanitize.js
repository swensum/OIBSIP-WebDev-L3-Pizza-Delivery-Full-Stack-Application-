// Blocks NoSQL operator injection: removes keys starting with "$" or containing "."
// from request bodies, params and (in place) query objects. Works with Express 5.
function clean(value) {
  if (Array.isArray(value)) return value.forEach(clean);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key];
      } else {
        clean(value[key]);
      }
    }
  }
}

export function sanitize(req, res, next) {
  clean(req.body);
  clean(req.params);
  clean(req.query);
  next();
}
