import { users } from "./constants.mjs";

export const getUserIndexById = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).send("inavalid number or bad request");
  }
  const userIndex = users.findIndex((user) => user.id === id);
  if (userIndex === -1) {
    return res.send("no index found");
  }
  req.userIndex = userIndex;
  req.id = id;
  next();
};

export const getParamsId = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).send("invalid number");
  }
  req.id = id;
  next();
};
