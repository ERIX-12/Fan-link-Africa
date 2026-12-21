import unittest
from task_catalog import TASKS, TaskType, get_task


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
