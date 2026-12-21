from dataclasses import dataclass
from enum import Enum


class TaskType(str, Enum):
    BUSINESS_ONBOARDING_REVIEW = "BUSINESS_ONBOARDING_REVIEW"
    CUSTOMER_JOURNEY_QA = "CUSTOMER_JOURNEY_QA"
    ADMIN_REVIEW_ASSISTANCE = "ADMIN_REVIEW_ASSISTANCE"
    SUPPORT_RESPONSE_DRAFT = "SUPPORT_RESPONSE_DRAFT"


@dataclass(frozen=True)
class TaskSpec:
    path: str
    instructions: str


TASKS = {
    TaskType.BUSINESS_ONBOARDING_REVIEW: TaskSpec(
        path="/business/register",
        instructions=(
            "Review the public business onboarding form. Identify the visible required fields, "
            "steps and confusing labels. Do not enter data, upload files, submit the form, "
            "create an account or contact anyone. Return a concise checklist for staff."
        ),
    ),
    TaskType.CUSTOMER_JOURNEY_QA: TaskSpec(
        path="/login",
        instructions=(
            "Review the public supporter sign-in journey. Check whether registration and "
            "password-reset navigation are discoverable. You may follow public navigation "
            "links, but do not enter credentials, create accounts, submit forms or make bookings. "
            "Report only UI/navigation findings; do not collect personal data."
        ),
    ),
    TaskType.ADMIN_REVIEW_ASSISTANCE: TaskSpec(
        path="/admin",
        instructions=(
            "Verify the admin route's access boundary. If authentication is required, stop and "
            "report the redirect or access barrier. Do not sign in, bypass access controls, "
            "inspect individual customer/business records, approve or reject applications, "
            "activate subscriptions, change roles or modify data. If a non-sensitive admin "
            "overview is publicly visible, report only aggregate labels, not personal data."
        ),
    ),
    TaskType.SUPPORT_RESPONSE_DRAFT: TaskSpec(
        path="/",
        instructions=(
            "Read only the public FANLINK homepage and business onboarding information, then draft a short answer to this "
            "generic question: 'How can a business get listed on FANLINK AFRICA?' Do not "
            "submit support forms, send messages or emails, or collect names, emails or phone numbers."
        ),
    ),
}


def get_task(task_type: TaskType, base_url: str) -> tuple[str, str]:
    spec = TASKS.get(task_type)
    if spec is None:
        raise ValueError("Unsupported automation task")
    return f"{base_url.rstrip('/')}{spec.path}", spec.instructions
