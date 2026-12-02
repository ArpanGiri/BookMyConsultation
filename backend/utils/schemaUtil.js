/**
 * Shared toJSON options for all schemas: exposes `id` as a string, removes
 * `_id` / `__v`, and strips sensitive fields such as password and salt.
 */
const toJSONOptions = {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id ? ret._id.toString() : ret.id;
    delete ret._id;
    delete ret.password;
    delete ret.salt;
    return ret;
  },
};

module.exports = { toJSONOptions };
