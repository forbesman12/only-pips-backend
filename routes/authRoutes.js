import { Router } from 'express';

import { signUp, verifyRegisterOtp, verifyLoginOtp, resendRegisterOtp, signIn, signOut, resendLoginOtp} from '../Controllers/authControllers.js';
import authorize from '../middlewares/authMiddleware.js';

const authRouter = Router();

//Sign up flow
authRouter.post('/sign-up', signUp);
authRouter.post('/verify-register-otp', verifyRegisterOtp);
authRouter.post('/resend-register-otp', resendRegisterOtp);

//Login flow
authRouter.post('/sign-in', signIn);
authRouter.post('/verify-login-otp', verifyLoginOtp);
authRouter.post('/resend-login-otp', resendLoginOtp);

//Auth sessions
authRouter.post('/sign-out', authorize, signOut);
authRouter.get('/status');

//2FA Auth
authRouter.post('/2fa/setup');
authRouter.post('/2fa/verify');
authRouter.post('/2fa/reset')


export default authRouter;