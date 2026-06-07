package io.github.nickm980.smallville.api.v1.dto;

public class RuntimeContextResponse {

    private String scenarioId = "";
    private String configRoot = "";
    private String runtimeRoot = "";
    private String memoryRoot = "";
    private String governanceMode = "local";
    private boolean operatorReadOnly;
    private boolean simulationFileEnabled;
    private boolean offlineMode;
    private boolean loopbackOnly;

    public String getScenarioId() {
	return scenarioId;
    }

    public void setScenarioId(String scenarioId) {
	this.scenarioId = scenarioId;
    }

    public String getConfigRoot() {
	return configRoot;
    }

    public void setConfigRoot(String configRoot) {
	this.configRoot = configRoot;
    }

    public String getRuntimeRoot() {
	return runtimeRoot;
    }

    public void setRuntimeRoot(String runtimeRoot) {
	this.runtimeRoot = runtimeRoot;
    }

    public String getMemoryRoot() {
	return memoryRoot;
    }

    public void setMemoryRoot(String memoryRoot) {
	this.memoryRoot = memoryRoot;
    }

    public String getGovernanceMode() {
	return governanceMode;
    }

    public void setGovernanceMode(String governanceMode) {
	this.governanceMode = governanceMode;
    }

    public boolean isOperatorReadOnly() {
	return operatorReadOnly;
    }

    public void setOperatorReadOnly(boolean operatorReadOnly) {
	this.operatorReadOnly = operatorReadOnly;
    }

    public boolean isSimulationFileEnabled() {
	return simulationFileEnabled;
    }

    public void setSimulationFileEnabled(boolean simulationFileEnabled) {
	this.simulationFileEnabled = simulationFileEnabled;
    }

    public boolean isOfflineMode() {
	return offlineMode;
    }

    public void setOfflineMode(boolean offlineMode) {
	this.offlineMode = offlineMode;
    }

    public boolean isLoopbackOnly() {
	return loopbackOnly;
    }

    public void setLoopbackOnly(boolean loopbackOnly) {
	this.loopbackOnly = loopbackOnly;
    }
}
