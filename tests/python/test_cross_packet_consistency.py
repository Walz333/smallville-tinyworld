"""Cross-packet consistency tests — verify agent names and counts agree across packets."""


def _agent_names(packet, key='agents'):
    return sorted(a['agentName'] for a in packet.get(key, []))


def test_memory_and_affect_agents_match(sidecar_packets):
    mem_names = _agent_names(sidecar_packets['memory'])
    aff_names = _agent_names(sidecar_packets['affect'])
    assert mem_names == aff_names, \
        f'Agent mismatch: memory={mem_names}, affect={aff_names}'


def test_world_and_memory_agents_match(sidecar_packets):
    world_names = sorted(
        a['name'] for a in sidecar_packets['world']['worldSnapshot']['agents']
    )
    mem_names = _agent_names(sidecar_packets['memory'])
    assert world_names == mem_names, \
        f'Agent mismatch: world={world_names}, memory={mem_names}'


def test_packet_versions_are_one(sidecar_packets):
    for name, packet in sidecar_packets.items():
        if 'packetVersion' in packet:
            assert packet['packetVersion'] == 1, \
                f'{name} packetVersion should be 1'


def test_source_metadata_present_in_all_packets(sidecar_packets):
    for name, packet in sidecar_packets.items():
        assert 'source' in packet, \
            f'{name} packet should have source metadata'
        meta = packet['source']
        assert 'ledgerGeneratedAtUtc' in meta
        assert 'ledgerExportSha256' in meta
        assert 'simulationSha256' in meta
