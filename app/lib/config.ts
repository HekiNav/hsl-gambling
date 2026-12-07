export const ironConfig = {
  cookieName: "hsl-gambling-session",
  password: process.env.COOKIE_PASSWORD || "",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
}