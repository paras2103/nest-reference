import { JwtPayload } from '.';

export type JwtRTPayload = JwtPayload & { refreshToken: string };
