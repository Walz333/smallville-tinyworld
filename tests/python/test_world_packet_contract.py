"""Contract tests for the deterministic world packet."""


def test_world_packet_validates(sidecar_packets, sidecar_validator):
    sidecar_validator.validate(
        sidecar_packets["world"],
        "world-packet.schema.yaml",
    )


def test_world_packet_preserves_evening_wind_without_sidecar_compensation(sidecar_packets):
    packet = sidecar_packets["world"]

    assert packet["dailyRhythmRuntime"]["eveningWind"] == "19:30-21:30"
    assert packet["dailyRhythmScenario"]["eveningWind"] == "19:30-21:30"
    assert packet["dailyRhythmMerged"]["eveningWind"] == "19:30-21:30"
    assert packet["dailyRhythmSupplementedFields"] == []
    assert packet["worldSnapshot"]["pendingProposalCount"] == 0
