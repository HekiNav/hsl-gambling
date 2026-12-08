
declare global {
    namespace NodeJS {
        interface ProcessEnv {
            POSTGRES_PASSWORD: string
            POSTGRES_USER: string
            POSTGRES_PORT: string

            API_PORT: string
        }
    }
}

export { }
