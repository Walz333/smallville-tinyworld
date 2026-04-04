"""Contract tests for scenario-config.schema.yaml — model routing coverage."""

import os

import pytest
import yaml
from jsonschema import Draft202012Validator

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SCHEMA_DIR = os.path.join(REPO_ROOT, 'schemas')
SCENARIOS_DIR = os.path.join(REPO_ROOT, 'scenarios')


def load_yaml(path):
    with open(path, 'r', encoding='utf-8') as f:
        return yaml.safe_load(f)


def load_schema(name):
    return load_yaml(os.path.join(SCHEMA_DIR, name))


ASPECT_KEYS = [
    'memoryRanking',
    'longTermPlanning',
    'shortTermPlanning',
    'activity',
    'conversation',
    'reflection',
]


class TestScenarioConfigSchema:
    """Validate the scenario-config schema defines modelRouting correctly."""

    def test_schema_exists(self):
        schema = load_schema('scenario-config.schema.yaml')
        assert schema is not None
        assert schema.get('title') == 'Smallville Scenario Config'

    def test_model_routing_property_defined(self):
        schema = load_schema('scenario-config.schema.yaml')
        props = schema['properties']
        assert 'modelRouting' in props
        assert props['modelRouting']['type'] == 'object'

    def test_model_routing_enumerates_all_aspects(self):
        schema = load_schema('scenario-config.schema.yaml')
        routing_props = schema['properties']['modelRouting']['properties']
        for key in ASPECT_KEYS:
            assert key in routing_props, f'modelRouting should define {key}'
            assert routing_props[key]['type'] == 'string'

    def test_model_routing_allows_additional_string_properties(self):
        schema = load_schema('scenario-config.schema.yaml')
        routing = schema['properties']['modelRouting']
        assert routing.get('additionalProperties', {}).get('type') == 'string'

    def test_model_routing_is_optional(self):
        schema = load_schema('scenario-config.schema.yaml')
        required = schema.get('required', [])
        assert 'modelRouting' not in required


class TestTwoHouseGardenConfig:
    """Validate the live two-house-garden-v1 config.yaml against the schema."""

    @pytest.fixture(scope='class')
    def config(self):
        return load_yaml(os.path.join(
            SCENARIOS_DIR, 'two-house-garden-v1', 'config.yaml',
        ))

    @pytest.fixture(scope='class')
    def schema(self):
        return load_schema('scenario-config.schema.yaml')

    def test_config_validates_against_schema(self, config, schema):
        validator = Draft202012Validator(schema)
        errors = list(validator.iter_errors(config))
        assert errors == [], f'Validation errors: {errors}'

    def test_config_has_model_routing(self, config):
        assert 'modelRouting' in config

    def test_config_routes_all_six_aspects(self, config):
        routing = config['modelRouting']
        for key in ASPECT_KEYS:
            assert key in routing, f'config should route {key}'
            assert isinstance(routing[key], str)
            assert len(routing[key]) > 0, f'{key} must not be empty'

    def test_config_routing_uses_known_model_tags(self, config):
        routing = config['modelRouting']
        known_models = {config['model']} | set(routing.values())
        for aspect, model in routing.items():
            assert model in known_models, \
                f'{aspect} routes to unknown model {model}'


class TestTinyWorldConfig:
    """Validate the tiny-world config.yaml — may or may not have routing."""

    @pytest.fixture(scope='class')
    def config(self):
        path = os.path.join(SCENARIOS_DIR, 'tiny-world', 'config.yaml')
        if not os.path.exists(path):
            pytest.skip('tiny-world config not found')
        return load_yaml(path)

    @pytest.fixture(scope='class')
    def schema(self):
        return load_schema('scenario-config.schema.yaml')

    def test_config_validates_against_schema(self, config, schema):
        validator = Draft202012Validator(schema)
        errors = list(validator.iter_errors(config))
        assert errors == [], f'Validation errors: {errors}'
