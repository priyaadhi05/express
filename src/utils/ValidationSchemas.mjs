import is_number from "is-number";

export const createUserValidation = {
  user_name: {
    notEmpty: {
      errorMessage: "user name must not be empty",
    },
    isLength: {
      options: { min: 3, max: 10 },
      errorMessage: "username name must be 3 - 10 chars",
    },
    isString: {
      errorMessage: "username must be string",
    },
  },
  password: {
    isInt: {
      errorMessage: "password is incorrect",
    },
  },
};
