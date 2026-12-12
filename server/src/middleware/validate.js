// Checks req.body against a zod schema. Errors go to errorHandler as a clean 400.
export const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body)
  next()
}