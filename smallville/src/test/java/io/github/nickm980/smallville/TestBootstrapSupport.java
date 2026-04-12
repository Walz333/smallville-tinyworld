package io.github.nickm980.smallville;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import io.github.nickm980.smallville.config.BootstrapContext;
import io.github.nickm980.smallville.config.SmallvilleConfig;

public final class TestBootstrapSupport {

    private TestBootstrapSupport() {
    }

    public static void useScenario(String scenarioId) {
	try {
	    Path runtimeRoot = Files.createTempDirectory("smallville-test-" + scenarioId + "-");
	    SmallvilleConfig.configureBootstrap(BootstrapContext.create(scenarioId, null, runtimeRoot, "local"));
	} catch (IOException e) {
	    throw new RuntimeException("Could not create test runtime root", e);
	}
    }
}
