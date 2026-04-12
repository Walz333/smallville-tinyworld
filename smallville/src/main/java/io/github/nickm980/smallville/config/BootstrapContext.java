package io.github.nickm980.smallville.config;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class BootstrapContext {

    private static final String DEFAULT_GOVERNANCE_MODE = "local";

    private final String scenarioId;
    private final Path configRoot;
    private final Path runtimeRoot;
    private final String governanceMode;

    private BootstrapContext(String scenarioId, Path configRoot, Path runtimeRoot, String governanceMode) {
	this.scenarioId = normalizeScenarioId(scenarioId);
	this.configRoot = normalizePath(configRoot);
	this.runtimeRoot = normalizePath(runtimeRoot);
	this.governanceMode = normalizeGovernanceMode(governanceMode);
    }

    public static BootstrapContext defaults() {
	return new BootstrapContext(null, null, null, DEFAULT_GOVERNANCE_MODE);
    }

    public static BootstrapContext create(String scenarioId, Path configRoot, Path runtimeRoot, String governanceMode) {
	return new BootstrapContext(scenarioId, configRoot, runtimeRoot, governanceMode);
    }

    public static BootstrapContext fromCommandLine(CommandLineArgs args) {
	if (args == null) {
	    return defaults();
	}

	return new BootstrapContext(
	    args.getScenarioId(),
	    pathOrNull(args.getConfigRoot()),
	    pathOrNull(args.getRuntimeRoot()),
	    args.getGovernanceMode());
    }

    public String getScenarioId() {
	if (scenarioId != null && !scenarioId.isBlank()) {
	    return scenarioId;
	}

	Path root = getConfigRoot();
	Path parent = root.getParent();
	if (parent != null && parent.getFileName() != null
	    && "scenarios".equalsIgnoreCase(parent.getFileName().toString())
	    && root.getFileName() != null) {
	    return root.getFileName().toString();
	}

	return "";
    }

    public Path getConfigRoot() {
	if (configRoot != null) {
	    return configRoot;
	}

	Path scenarioRoot = resolveScenarioRoot();
	if (scenarioRoot != null) {
	    return scenarioRoot;
	}

	return Paths.get(".").toAbsolutePath().normalize();
    }

    public Path getRuntimeRoot() {
	if (runtimeRoot != null) {
	    return runtimeRoot;
	}

	Path configBase = getConfigRoot();
	Path parent = configBase.getParent();
	if (parent != null && parent.getFileName() != null
	    && "scenarios".equalsIgnoreCase(parent.getFileName().toString())
	    && parent.getParent() != null) {
	    return parent.getParent().resolve(".smallville-runtime").resolve(resolveRuntimeLeafName());
	}

	return configBase;
    }

    public Path getMemoryRoot() {
	return getRuntimeRoot().resolve(".smallville-memory");
    }

    public String getGovernanceMode() {
	return governanceMode;
    }

    public boolean isGovernedMode() {
	return "governed".equals(governanceMode);
    }

    public boolean isOperatorReadOnly() {
	return isGovernedMode();
    }

    public List<Path> buildScenarioFileCandidates(String file) {
	List<Path> candidates = new ArrayList<Path>();
	if (scenarioId == null || scenarioId.isBlank()) {
	    return candidates;
	}

	candidates.add(Paths.get("scenarios", scenarioId, file));
	candidates.add(Paths.get("..", "scenarios", scenarioId, file));
	return candidates;
    }

    private Path resolveScenarioRoot() {
	for (Path candidate : buildScenarioFileCandidates("config.yaml")) {
	    Path parent = candidate.getParent();
	    if (parent != null && Files.exists(parent)) {
		return parent.toAbsolutePath().normalize();
	    }
	}

	return null;
    }

    private String resolveRuntimeLeafName() {
	String selectedScenario = getScenarioId();
	if (selectedScenario != null && !selectedScenario.isBlank()) {
	    return selectedScenario;
	}

	Path fileName = getConfigRoot().getFileName();
	return fileName == null ? "default" : fileName.toString();
    }

    private static String normalizeScenarioId(String scenarioId) {
	if (scenarioId == null) {
	    return null;
	}

	String trimmed = scenarioId.trim();
	return trimmed.isEmpty() ? null : trimmed;
    }

    private static Path normalizePath(Path path) {
	if (path == null) {
	    return null;
	}

	return path.toAbsolutePath().normalize();
    }

    private static Path pathOrNull(String value) {
	if (value == null || value.isBlank()) {
	    return null;
	}

	return Paths.get(value.trim());
    }

    private static String normalizeGovernanceMode(String governanceMode) {
	if (governanceMode == null || governanceMode.isBlank()) {
	    return DEFAULT_GOVERNANCE_MODE;
	}

	String normalized = governanceMode.trim().toLowerCase(Locale.ROOT);
	if ("governed".equals(normalized)) {
	    return normalized;
	}

	return DEFAULT_GOVERNANCE_MODE;
    }
}
