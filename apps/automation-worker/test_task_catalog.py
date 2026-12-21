import os
import unittest
from unittest.mock import patch
from staging_origin import validated_staging_origin
from task_catalog import TASKS, TaskType, get_task


class StagingOriginTests(unittest.TestCase):
    def test_requires_exact_staging_host(self):
        with patch.dict(os.environ, {
            "FANLINK_APP_URL": "https://fanlink-africa-staging.onrender.com",
            "FANLINK_STAGING_HOST": "fanlink-africa-staging.onrender.com",
        }, clear=False):
            self.assertEqual(
                validated_staging_origin(),
                ("https://fanlink-africa-staging.onrender.com", "fanlink-africa-staging.onrender.com"),
            )

    def test_rejects_production_host_even_if_environment_says_staging(self):
        with patch.dict(os.environ, {
            "FANLINK_APP_URL": "https://fanlink-africa-7kqu.onrender.com",
            "FANLINK_STAGING_HOST": "fanlink-africa-7kqu.onrender.com",
        }, clear=False):
            self.assertIsNone(validated_staging_origin())

    def test_rejects_mismatched_host(self):
        with patch.dict(os.environ, {
            "FANLINK_APP_URL": "https://fanlink-africa-7kqu.onrender.com",
            "FANLINK_STAGING_HOST": "fanlink-africa-staging.onrender.com",
        }, clear=False):
            self.assertIsNone(validated_staging_origin())


class TaskCatalogTests(unittest.TestCase):
    def test_all_four_workflows_are_allowlisted(self):
        self.assertEqual(len(TASKS), 4)
        for task_type in TaskType:
            url, instructions = get_task(task_type, "https://fanlink.example")
            self.assertTrue(url.startswith("https://fanlink.example/"))
            self.assertTrue(instructions)

    def test_unsupported_task_is_rejected(self):
        with self.assertRaises((ValueError, KeyError)):
            get_task("ARBITRARY_TASK", "https://fanlink.example")

    def test_user_cannot_supply_target_url_or_prompt(self):
        url, _ = get_task(TaskType.BUSINESS_ONBOARDING_REVIEW, "https://fanlink.example")
        self.assertEqual(url, "https://fanlink.example/business/register")


if __name__ == "__main__":
    unittest.main()
