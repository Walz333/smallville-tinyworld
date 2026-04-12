package io.github.nickm980.smallville.config;

import com.beust.jcommander.Parameter;

public class CommandLineArgs {

    @Parameter(names = "--port", description = "Port to run server on", required = false)
    private int port = 8080;

    @Parameter(names = "--api-key", description = "Optional API key for hosted providers. Not required for local Ollama.", required = false)
    private String apiKey;

    @Parameter(names = "--python-server-port", description = "Python server port", required = false)
    private String pythonServerPort;

    @Parameter(names = "--scenario-id", description = "Explicit scenario identifier", required = false)
    private String scenarioId;

    @Parameter(names = "--config-root", description = "Explicit root directory for config.yaml and simulation.yaml", required = false)
    private String configRoot;

    @Parameter(names = "--runtime-root", description = "Explicit runtime root for auditable runtime outputs", required = false)
    private String runtimeRoot;

    @Parameter(names = "--governance-mode", description = "Operator mode: local or governed", required = false)
    private String governanceMode = "local";

    public String getPythonServerPort() {
	return pythonServerPort;
    }

    public int getPort() {
	return port;
    }

    public String getApiKey() {
	return apiKey;
    }

    public String getScenarioId() {
	return scenarioId;
    }

    public String getConfigRoot() {
	return configRoot;
    }

    public String getRuntimeRoot() {
	return runtimeRoot;
    }

    public String getGovernanceMode() {
	return governanceMode;
    }
}
