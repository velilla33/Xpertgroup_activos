
export class AppConfig {
    private static instance: AppConfig;

    private readonly appName: string;
    private readonly version: string;
    private readonly environment: string;

    private constructor() {
        this.appName = "XpertGroup Activos";
        this.version = "1.0.0";
        this.environment = "development";
    }

    public static getInstance(): AppConfig {
        if (!AppConfig.instance) {
            AppConfig.instance = new AppConfig();
        }

        return AppConfig.instance;
    }

    public getAppName(): string {
        return this.appName;
    }

    public getVersion(): string {
        return this.version;
    }

    public getEnvironment(): string {
        return this.environment;
    }

    public getConfiguration(): {
        appName: string;
        version: string;
        environment: string;
    } {
        return {
            appName: this.appName,
            version: this.version,
            environment: this.environment
        };
    }
}

export default AppConfig;
