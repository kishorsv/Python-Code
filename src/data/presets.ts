import { WorkspaceFile } from '../types/ide';

export interface QuickPreset {
  id: string;
  label: string;
  category: string;
  description: string;
  prompt: string;
  code: string;
}

export const QUICK_PRESETS: QuickPreset[] = [
  {
    id: 'primes',
    label: 'Prime Numbers',
    category: 'Algorithms',
    description: 'Compute and display the first 50 prime numbers and their sum.',
    prompt:
      'What is the sum of the first 50 prime numbers? Generate and run Python code for the calculation, and print the results.',
    code: `def first_n_primes(n: int) -> list[int]:
    primes: list[int] = []
    candidate = 2
    while len(primes) < n:
        if all(candidate % p != 0 for p in primes if p * p <= candidate):
            primes.append(candidate)
        candidate += 1
    return primes


if __name__ == "__main__":
    primes = first_n_primes(50)
    print(f"First {len(primes)} primes: {primes}")
    print(f"Sum of first 50 primes: {sum(primes)}")
`
  },
  {
    id: 'fibonacci',
    label: 'Fibonacci Series',
    category: 'Dynamic Programming',
    description: 'Generate Fibonacci numbers up to 100 and compute their total.',
    prompt:
      'Write a Python script to compute the Fibonacci sequence up to 100 and print all terms along with their sum.',
    code: `def fibonacci_up_to(limit: int) -> list[int]:
    seq: list[int] = []
    a, b = 0, 1
    while a <= limit:
        seq.append(a)
        a, b = b, a + b
    return seq


if __name__ == "__main__":
    terms = fibonacci_up_to(100)
    print("Fibonacci terms <= 100:", terms)
    print("Total sum:", sum(terms))
`
  },
  {
    id: 'monte-carlo-pi',
    label: 'Monte Carlo Pi',
    category: 'Simulation',
    description: 'Estimate Pi with 50,000 random samples and calculate error.',
    prompt:
      'Estimate Pi using a Monte Carlo simulation with 50,000 random points in Python. Print the accuracy percentage.',
    code: `import math
import random


def estimate_pi(samples: int = 50_000, seed: int = 42) -> float:
    rng = random.Random(seed)
    inside_circle = 0
    for _ in range(samples):
        x = rng.random()
        y = rng.random()
        if x * x + y * y <= 1.0:
            inside_circle += 1
    return 4.0 * inside_circle / samples


if __name__ == "__main__":
    pi_est = estimate_pi(50_000)
    accuracy = (1.0 - abs(pi_est - math.pi) / math.pi) * 100
    print(f"Estimated Pi: {pi_est:.6f}")
    print(f"Actual Pi:    {math.pi:.6f}")
    print(f"Accuracy:     {accuracy:.4f}%")
`
  },
  {
    id: 'palindromes',
    label: 'Palindromes',
    category: 'Data Inspection',
    description: 'Verify whether numeric inputs read identically forwards and backwards.',
    prompt:
      'Write and execute a Python script to check if a list of numbers [121, 1331, 12321, 45654, 9876] are palindromes.',
    code: `def is_palindrome_number(value: int) -> bool:
    text = str(value)
    return text == text[::-1]


if __name__ == "__main__":
    numbers = [121, 1331, 12321, 45654, 9876]
    for num in numbers:
        status = "Palindrome" if is_palindrome_number(num) else "Not a palindrome"
        print(f"{num:>6} -> {status}")
`
  },
  {
    id: 'quicksort',
    label: 'QuickSort Benchmark',
    category: 'Performance',
    description: 'Benchmark recursive QuickSort across 100 random integers.',
    prompt:
      'Write a Python script implementing QuickSort on 100 random integers. Benchmark performance and verify sorted order.',
    code: `import random
import time


def quicksort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)


if __name__ == "__main__":
    data = [random.randint(1, 1000) for _ in range(100)]
    start = time.perf_counter()
    sorted_data = quicksort(data)
    elapsed_ms = (time.perf_counter() - start) * 1000
    is_valid = sorted_data == sorted(data)
    print(f"Sorted {len(sorted_data)} items in {elapsed_ms:.3f} ms | Verified: {is_valid}")
    print("Preview:", sorted_data[:12])
`
  },
  {
    id: 'regex',
    label: 'Regex Extractor',
    category: 'Text Parsing',
    description: 'Extract emails, URLs, and phone numbers from raw text with regex.',
    prompt:
      'Write a Python script using regex to parse and extract email addresses, URLs, and phone numbers from a sample raw text block.',
    code: `import re

SAMPLE_TEXT = """
Reach our engineering desk at team@aqenix.dev or support@python.org.
Docs: https://docs.python.org/3/ and https://github.com/kishorsv/Python-Code
Hotline: +1-555-234-8910 or 415-890-1122.
"""


def extract_entities(text: str) -> dict[str, list[str]]:
    emails = re.findall(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", text)
    urls = re.findall(r"https?://[^\\s]+", text)
    phones = re.findall(r"(?:\\+?\\d{1,3}-)?\\d{3}-\\d{3}-\\d{4}", text)
    return {"emails": emails, "urls": urls, "phones": phones}


if __name__ == "__main__":
    result = extract_entities(SAMPLE_TEXT)
    for key, values in result.items():
        print(f"{key.upper()}: {values}")
`
  }
];

export const DEFAULT_PYTHON_CODE = `from functools import lru_cache


@lru_cache(maxsize=None)
def fibonacci(n: int) -> int:
    """Return the nth Fibonacci number using memoization."""
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)


def analyze_sequence(count: int) -> dict[str, object]:
    values = [fibonacci(i) for i in range(count)]
    return {
        "count": len(values),
        "values": values,
        "sum": sum(values),
        "max": max(values) if values else 0,
    }


if __name__ == "__main__":
    report = analyze_sequence(10)
    print("Sequence:", report["values"])
    print(f"Total sum: {report['sum']} | Peak: {report['max']}")
`;

export const DEFAULT_WORKSPACE_FILES: WorkspaceFile[] = [
  {
    id: 'file-main',
    name: 'main.py',
    content: DEFAULT_PYTHON_CODE,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'file-algorithms',
    name: 'algorithms.py',
    content: QUICK_PRESETS[0].code,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'file-tests',
    name: 'test_main.py',
    content: `import unittest
from main import fibonacci, analyze_sequence


class TestFibonacci(unittest.TestCase):
    def test_base_cases(self):
        self.assertEqual(fibonacci(0), 0)
        self.assertEqual(fibonacci(1), 1)

    def test_sequence_report(self):
        report = analyze_sequence(6)
        self.assertEqual(report["values"], [0, 1, 1, 2, 3, 5])
        self.assertEqual(report["sum"], 12)


if __name__ == "__main__":
    unittest.main()
`,
    updatedAt: new Date().toISOString()
  }
];
