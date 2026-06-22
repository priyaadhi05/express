import Router from "express";
import { getParamsId, getUserIndexById } from "../utils/middleware.mjs";
import { users } from "../utils/constants.mjs";
import { checkSchema, validationResult, matchedData } from "express-validator";
import { createUserValidation } from "../utils/ValidationSchemas.mjs";
import { User } from "../mongoose/schema/user.mjs";
import { hashPassword } from "../utils/helper.mjs";

const router = Router();

router.get("/api/users", (req, res) => {
  console.log(req.signedCookies);
  console.log(req.sessionID);
  if (req.signedCookies.user && req.signedCookies.user === "admin") {
    const {
      query: { filter, value },
    } = req;
    console.log(filter, value);
    if (filter || value) {
      const filteredUsers = users.filter((user) =>
        user[filter]?.toLowerCase().includes(value?.toLowerCase()),
      );

      return res.send(filteredUsers);
    }
    return res.send(users);
  } else {
    return res.send({ msg: "you are not admin" });
  }
});

router.get("/api/users/:id", getParamsId, async (req, res) => {
  // const id = req.id;
  // const user = users.find((user) => user.id === id);
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      return res.send(user);
    }
  } catch (err) {
    return res.send(err);
  }
});

// complete update - entire row get update
router.put("/api/users/:id", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedUser) {
      return res.status(401).send("user not found for given id");
    }
    return res.json({ message: "user updated", user: updatedUser });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
  //   const userIndex = req.userIndex;
  //   const { body } = req;
  //   users[userIndex] = { ...users[userIndex], ...body };

  // const index = req.userIndex;

  // users[index] = {
  //   id: req.id,
  //   user_name: req.body.user_name,
  // };
  // console.log("index:", index);
  // console.log("body:", req.body);
  // console.log("before:", users[index]);
  // return res.status(200).send({ msg: "user updated", user: users[index] });
});

router.patch("/api/users/:id", async (req, res) => {
  // const { body } = req;
  // const userIndex = req.userIndex;
  // users[userIndex] = { ...users[userIndex], ...body };
  // return res.status(200).send({ msg: "patch work done" });

  try {
    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedUser) {
      return res.status(401).send("user not found for id");
    }
    return res.status(200).send(updatedUser);
  } catch (error) {
    return res.status(500).send(error.message);
  }
});

router.delete("/api/users/:id", async (req, res) => {
  // const userIndex = req.userIndex;
  // users.splice(userIndex, 1);
  try {
    const deleteUser = await User.findByIdAndDelete(req.params.id);
    return res.status(200).send({ msg: `${req.params.id} deleted` });
  } catch (error) {
    return res.status(500).send(error.message);
  }
});

router.post(
  "/api/users",
  checkSchema(createUserValidation),
  async (req, res) => {
    console.log("inside post methd");
    const result = validationResult(req);
    console.log(result);
    if (!result.isEmpty()) {
      return res.status(400).send({ error: result.array() });
    }
    const body = matchedData(req);
    body.password = hashPassword(body.password);
    // const newUser = { id: users[users.length - 1].id + 1, ...body };
    // users.push(newUser);
    try {
      const newUser = new User(body);

      const savedUser = await newUser.save();
      return res.status(201).send(savedUser);
    } catch (err) {
      return res.status(400).send(`Error:${err}`);
    }
  },
);
export default router;
