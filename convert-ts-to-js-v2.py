#!/usr/bin/env python3
"""Careful TypeScript to JavaScript converter - handles specific patterns found in the MANDI-2 project."""

import re
import os

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    result = []
    skip_until_brace_close = 0  # For skipping interface blocks
    in_interface = False
    brace_depth = 0
    
    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()
        
        # ── Skip interface declarations ──
        if re.match(r'^\s*(export\s+)?interface\s+\w+', stripped):
            in_interface = True
            brace_depth = 0
            # Count braces in this line
            brace_depth += stripped.count('{') - stripped.count('}')
            if brace_depth <= 0:
                in_interface = False
            i += 1
            continue
        
        if in_interface:
            brace_depth += stripped.count('{') - stripped.count('}')
            if brace_depth <= 0:
                in_interface = False
            i += 1
            continue
        
        # ── Skip standalone type exports ──
        if re.match(r'^\s*export\s+type\s+\w+\s*=', stripped):
            # Check if it's a single-line type
            if ';' in stripped and stripped.count(';') >= 1 and '{' not in stripped:
                i += 1
                continue
            # Multi-line type (union types with |)
            if stripped.endswith('|') or not stripped.endswith(';'):
                j = i + 1
                while j < len(lines):
                    if lines[j].strip().endswith(';'):
                        j += 1
                        break
                    j += 1
                i = j
                continue
            i += 1
            continue
        
        # ── Skip `type Name = ...` (non-exported) ──
        if re.match(r'^\s*type\s+\w+\s*=', stripped) and not stripped.startswith('//'):
            if ';' in stripped and '{' not in stripped:
                i += 1
                continue
            if stripped.endswith('|') or not stripped.endswith(';'):
                j = i + 1
                while j < len(lines):
                    if lines[j].strip().endswith(';'):
                        j += 1
                        break
                    j += 1
                i = j
                continue
            i += 1
            continue
        
        # ── Process the line: remove inline TypeScript syntax ──
        processed = line
        
        # Remove `import type { ... }` lines
        if re.match(r'^\s*import\s+type\s+', processed):
            i += 1
            continue
        
        # Remove `import { type Foo }` -> `import { Foo }`
        processed = re.sub(r'import\s*\{\s*type\s+(\w+)', r'import { \1', processed)
        
        # Remove `import type { Metadata } from "next";`
        if 'import type' in processed and 'Metadata' in processed:
            i += 1
            continue
        
        # Remove generic type from create<AppState>
        processed = re.sub(r'create<[^>]+>', 'create', processed)
        
        # Remove generic type from function declarations
        processed = re.sub(r'(function\s+\w+)<[^>]+>', r'\1', processed)
        
        # Remove useState<Type>(...)  ->  useState(...)
        processed = re.sub(r'useState<[^>]+>', 'useState', processed)
        
        # Remove useRef<HTMLDivElement>(null)  ->  useRef(null)
        processed = re.sub(r'useRef<[^>]+>', 'useRef', processed)
        
        # Remove useMemo<Type>(...)  ->  useMemo(...)
        processed = re.sub(r'useMemo<[^>]+>', 'useMemo', processed)
        
        # Remove useCallback<Type>(...)  ->  useCallback(...)
        processed = re.sub(r'useCallback<[^>]+>', 'useCallback', processed)
        
        # Remove `as unknown as Type` assertions
        processed = re.sub(r'\s+as\s+unknown\s+as\s+\S+', '', processed)
        
        # Remove `as 'supplier' | 'buyer' | ...` type assertions
        # This is a multi-pattern thing, handle common cases
        processed = re.sub(r"\s+as\s+'[^']+'(?:\s*\|\s*'[^']+')*", '', processed)
        
        # Remove `as Type` assertions (simple type names)
        processed = re.sub(r'\s+as\s+\w+', '', processed)
        
        # Remove `: React.ElementType` annotations
        processed = re.sub(r':\s*React\.ElementType', '', processed)
        
        # Remove `: Parameters<ReturnType<typeof useAppStore>['setCurrentPage']>[0]` 
        processed = re.sub(r":\s*Parameters<ReturnType<typeof\s+\w+>\['[^']+'\]>\[0\]", '', processed)
        
        # Remove type annotations from const declarations
        # const x: Record<string, string> = ...  ->  const x = ...
        processed = re.sub(r'(const\s+\w+):\s*Record<[^>]+>\s*=', r'\1 =', processed)
        
        # const x: SomeType[] = ...  ->  const x = ...
        processed = re.sub(r'(const\s+\w+):\s*\w+\[\]\s*=', r'\1 =', processed)
        
        # const x: SomeType = ...  ->  const x = ... (but only for capitalized types)
        processed = re.sub(r'(const\s+\w+):\s*[A-Z]\w*(?:<[^>]+>)?\s*=', r'\1 =', processed)
        
        # Remove `: Metadata` annotation (for layout.tsx)
        processed = re.sub(r':\s*Metadata\s*=', '=', processed)
        
        # Remove `: React.FormEvent` and `: React.FormEvent<HTMLFormElement>`
        processed = re.sub(r':\s*React\.FormEvent(?:<[^>]+>)?', '', processed)
        
        # Remove `: React.ChangeEvent<HTMLInputElement>`
        processed = re.sub(r':\s*React\.ChangeEvent<[^>]+>', '', processed)
        
        # Remove `: boolean` from function params
        processed = re.sub(r'\((\w+):\s*boolean\)', r'(\1)', processed)
        
        # Remove `: string | null` from function params
        processed = re.sub(r'\((\w+):\s*string\s*\|\s*null\)', r'(\1)', processed)
        
        # Remove `: string` from function params
        processed = re.sub(r'\((\w+):\s*string\)', r'(\1)', processed)
        
        # Remove `: number` from function params
        processed = re.sub(r'\((\w+):\s*number\)', r'(\1)', processed)
        
        # Remove `: Page` from function params
        processed = re.sub(r'\((\w+):\s*Page\)', r'(\1)', processed)
        
        # Remove `(e: React.FormEvent)` -> `(e)`
        processed = re.sub(r'\(e:\s*React\.\w+(?:<[^>]+>)?\)', '(e)', processed)
        
        # Handle specific param type patterns
        # (index: number, field: keyof Type, value: string | number) -> (index, field, value)
        processed = re.sub(
            r'\((\w+):\s*number,\s*(\w+):\s*keyof\s+\w+,\s*(\w+):\s*string\s*\|\s*number\)',
            r'(\1, \2, \3)',
            processed
        )
        
        # Remove `: { name: string; role: string } | null` from params
        processed = re.sub(r'\((\w+):\s*\{[^}]+\}(?:\s*\|\s*null)?\)', r'(\1)', processed)
        
        # Handle destructured props with types
        # ({ page }: { page: Page })  ->  ({ page })
        processed = re.sub(r'\(\s*\{([^}]+)\}\s*:\s*\{[^}]+\}\s*\)', r'({ \1 })', processed)
        
        # Handle `onNavClick?: () => void` in destructured params
        processed = re.sub(r'onNavClick\?:\s*\(\)\s*=>\s*void', 'onNavClick', processed)
        
        # Remove `| null` from type annotations (be careful not to remove from code logic)
        # Only remove in specific type annotation contexts
        
        # Handle formatter callbacks
        # formatter={(value: string) =>  ->  formatter={(value) =>
        processed = re.sub(r'\(value:\s*string\)\s*=>', '(value) =>', processed)
        
        # tickFormatter={(v: number) =>  ->  tickFormatter={(v) =>
        processed = re.sub(r'\(v:\s*number\)\s*=>', '(v) =>', processed)
        
        # Remove `(n: number)` -> `(n)`  and `(d: string)` -> `(d)`
        processed = re.sub(r'\(n:\s*number\)', '(n)', processed)
        processed = re.sub(r'\(d:\s*string\)', '(d)', processed)
        
        # Remove type from Readonly<{...}>
        # This is for layout.tsx params
        processed = re.sub(r'Readonly<\{[^}]+\}>', '', processed)
        
        # Remove `(cx: number, cy: number)` etc from inline destructured
        # Handle `: { cx: number; cy: number }` etc
        processed = re.sub(r'\{\s*(\w+)\s*\}:\s*\{\s*\w+:\s*number\s*;\s*\w+:\s*number\s*\}', r'{ \1 }', processed)
        
        # Handle `(valuePrefix = '', valueSuffix = '')` with type annotations
        processed = re.sub(r'(\w+)\?\s*:\s*string\s*=\s*\'\'', r"\1 = ''", processed)
        processed = re.sub(r'(\w+)\?\s*:\s*string\s*=\s*\'[^\']*\'', r"\1 = ''", processed)
        
        # Remove `: Record<string, unknown>` 
        processed = re.sub(r':\s*Record<string,\s*unknown>', '', processed)
        
        # Remove optional type annotations like `active?: boolean`
        processed = re.sub(r'(\w+)\?\s*:\s*boolean', r'\1', processed)
        processed = re.sub(r'(\w+)\?\s*:\s*Array<[^>]+>', r'\1', processed)
        processed = re.sub(r"(\w+)\?\s*:\s*string", r'\1', processed)
        processed = re.sub(r'(\w+)\?\s*:\s*number', r'\1', processed)
        
        # Remove `item.grade = value as string` -> `item.grade = value`
        processed = re.sub(r'=\s*value\s+as\s+string', '= value', processed)
        
        # Handle `: ChallanData` and similar in useState
        # Already handled by useState<> removal
        
        # Handle `challans as unknown as ChallanData[]` 
        # Already handled by `as unknown as` removal
        
        # Remove `@param` JSDoc type annotations
        
        # Handle specific `: { page: Page }` pattern
        # function PlaceholderPage({ page }: { page: Page }) -> function PlaceholderPage({ page })
        # Already handled by the destructured props regex
        
        # Handle `function KpiCard({ config, onClick }: { config: KpiCardConfig; onClick: () => void })`
        # Already handled by destructured props regex
        
        # Handle `function MiniMetricCard({ config, onClick }: { config: MiniCardConfig; onClick: () => void })`
        # Already handled
        
        # Handle `(challan: ChallanData)` -> `(challan)`
        processed = re.sub(r'\((\w+):\s*\w+Data\)', r'(\1)', processed)
        
        # Handle `(existingChallans: ChallanData[])` -> `(existingChallans)`
        processed = re.sub(r'\((\w+):\s*\w+\[\]\)', r'(\1)', processed)
        
        # Clean up extra whitespace (but preserve indentation)
        # Only collapse double+ spaces that aren't at line start (indentation)
        parts = processed.split('\t')
        # Don't collapse indentation
        
        result.append(processed)
        i += 1
    
    # Join and clean up multiple blank lines
    content = ''.join(result)
    content = re.sub(r'\n{3,}', '\n\n', content)
    content = content.strip() + '\n'
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"Converted: {filepath}")


def main():
    base = '/home/z/my-project'
    components = [
        'app-shell', 'challan', 'consignment', 'dashboard', 'expenses',
        'login', 'masters', 'notifications', 'reports', 'sales-proceeding',
        'settings', 'stock'
    ]
    for comp in components:
        process_file(os.path.join(base, 'src/components/erp', f'{comp}.jsx'))


if __name__ == '__main__':
    main()
