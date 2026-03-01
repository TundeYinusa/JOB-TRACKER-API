
export const validate = (schema) => (req, res, next) => {
  try {
    req.validated = {
      body: schema.body ? schema.body.parse(req.body) : req.body,
      params: schema.params ? schema.params.parse(req.params) : req.params,
      query: schema.query ? schema.query.parse(req.query) : req.query,
    };
    next();
  } catch (e) {
    next(e);
  }
};