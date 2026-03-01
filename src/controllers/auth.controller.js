
import * as Auth from "../services/auth.service.js";

export async function register(req, res, next) {
  try {
    const { fullName, email, password } = req.validated.body;
    const { user, token } = await Auth.register({ fullName, email, password });
    res.status(201).json({ token, user: { id: user.id, fullName: user.fullName, email: user.email } });
  } catch (e) { next(e); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.validated.body;
    const { user, token } = await Auth.login({ email, password });
    res.json({ token, user: { id: user.id, fullName: user.fullName, email: user.email } });
  } catch (e) { next(e); }
}