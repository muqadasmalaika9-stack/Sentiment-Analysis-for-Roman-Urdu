"""Sentences used as one-tap examples in the frontend.

Kept server-side so the UI doesn't hardcode Urdu strings.
"""

from .schemas import Example

EXAMPLES: list[Example] = [
    Example(text="Aaj mausam kitna pyara hai, dil khush ho gaya", label="positive"),
    Example(text="Service bilkul bakwas thi, paisa barbaad ho gaya", label="negative"),
    Example(text="Meeting kal subah das baje start hogi", label="neutral"),
    Example(text="Khana lajawab tha, dobara zaroor aaunga", label="positive"),
    Example(text="Delivery teen din late aayi aur koi jawab nahi diya", label="negative"),
    Example(text="Report main ne kal shaam ko email kar di hai", label="neutral"),
]
