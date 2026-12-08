
declare global {
    namespace NodeJS {
        interface ProcessEnv {
            POSTGRES_PASSWORD: string
            POSTGRES_USER: string
            POSTGRES_PORT: string
            POSTGRES_HOST: string

            API_PORT: string
        }
    }
}

export { }
