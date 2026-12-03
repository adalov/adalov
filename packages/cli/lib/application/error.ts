export class CliError extends Error {
    public readonly code: string = 'CLI_ERROR';
    public readonly exitCode: number = 1;
}

export class CliConfigurationError extends CliError {
    public override readonly code: string = 'CLI_CONFIGURATION_ERROR';
    /**
     * Uses exit code 78 for invalid CLI configuration,
     * following EX_CONFIG from the historical BSD sysexits convention.
     */
    public override readonly exitCode: number = 78;
}
