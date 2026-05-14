#!/usr/bin/env python3
"""Convert TypeScript .tsx/.ts files to JavaScript .jsx/.js files by removing TypeScript syntax."""

import re
import os
import sys

def remove_typescript(content, filename):
    """Remove TypeScript-specific syntax from file content."""
    
    original = content
    
    # ── Remove entire interface declarations (including multi-line) ──
    # Match: interface Name { ... } or interface Name extends Foo { ... }
    content = re.sub(
        r'^\s*interface\s+\w+(\s+extends\s+\w+)?\s*\{[^}]*(?:\{[^}]*\}[^}]*)*\}',
        '',
        content,
        flags=re.MULTILINE | re.DOTALL
    )
    
    # ── Remove standalone type exports/declarations ──
    # Match: export type Name = ...  or  type Name = ...
    content = re.sub(
        r'^\s*export\s+type\s+\w+\s*=\s*[^;]+;',
        '',
        content,
        flags=re.MULTILINE
    )
    content = re.sub(
        r'^\s*type\s+\w+\s*=\s*[^;]+;',
        '',
        content,
        flags=re.MULTILINE
    )
    
    # Multi-line type declarations
    content = re.sub(
        r'^\s*export\s+type\s+\w+\s*=\s*[^;]*?(?:\n\s*\|[^;]*)*;',
        '',
        content,
        flags=re.MULTILINE
    )
    content = re.sub(
        r'^\s*type\s+\w+\s*=\s*[^;]*?(?:\n\s*\|[^;]*)*;',
        '',
        content,
        flags=re.MULTILINE
    )
    
    # ── Remove generic type parameters from function/class declarations ──
    # export default function Foo<Generic>()  ->  export default function Foo()
    content = re.sub(r'(function\s+\w+)<[^>]+>', r'\1', content)
    # const Foo = <Generic,>() =>  ->  const Foo = () =>
    content = re.sub(r'(const\s+\w+\s*=\s*)<[^>]+>\s*(\([^)]*\))\s*=>', r'\1\2 =>', content)
    
    # ── Remove type parameter from create<AppState> ──
    content = re.sub(r'create<[^>]+>', 'create', content)
    
    # ── Remove as Type assertions ──
    # as unknown as ChallanData[]  ->  (remove entirely)
    content = re.sub(r'\s+as\s+unknown\s+as\s+\S+', '', content)
    # as 'supplier' | 'buyer' | ...  ->  (remove entirely)
    content = re.sub(r'\s+as\s+\'[^\']*\'(?:\s*\|\s*\'[^\']*\')*', '', content)
    # as ChallanData  ->  (remove entirely)
    content = re.sub(r'\s+as\s+\w+', '', content)
    
    # ── Remove React.ElementType type annotations ──
    # : React.ElementType -> remove
    content = re.sub(r':\s*React\.ElementType', '', content)
    
    # ── Remove Parameters<ReturnType<typeof useAppStore>['setCurrentPage']>[0] patterns ──
    content = re.sub(r':\s*Parameters<ReturnType<typeof\s+\w+>\[\'[^\']+\'\]>\[0\]', '', content)
    
    # ── Remove type annotations from variable declarations ──
    # const x: Record<string, ...> = ...
    content = re.sub(r'(\bconst\s+\w+):\s*Record<[^>]+>', r'\1', content)
    # const x: SomeType = ...
    content = re.sub(r'(\bconst\s+\w+):\s*[A-Z]\w*(?:<[^>]+>)?\s*=', r'\1 =', content)
    # const x: SomeType[] = ...
    content = re.sub(r'(\bconst\s+\w+):\s*\w+\[\]\s*=', r'\1 =', content)
    # let x: SomeType = ...
    content = re.sub(r'(\blet\s+\w+):\s*\w+(?:<[^>]+>)?\s*=', r'\1 =', content)
    
    # ── Remove type annotations from function parameters ──
    # (e: React.FormEvent) -> (e)
    content = re.sub(r'\(e:\s*React\.FormEvent(?:<[^>]+>)?\)', '(e)', content)
    # (page: Page) -> (page)
    content = re.sub(r'\((\w+):\s*Page\)', r'(\1)', content)
    # (page: string) -> (page) etc for basic types
    content = re.sub(r'\((\w+):\s*(?:string|number|boolean)\)', r'(\1)', content)
    
    # ── Remove type from useState<Type> ──
    content = re.sub(r'useState<[^>]+>', 'useState', content)
    
    # ── Remove type from useRef<HTMLDivElement> ──
    content = re.sub(r'useRef<[^>]+>', 'useRef', content)
    
    # ── Remove type from useMemo<Type> ──
    content = re.sub(r'useMemo<[^>]+>', 'useMemo', content)
    
    # ── Remove type from useCallback<(x: string) => ...> ──
    content = re.sub(r'useCallback<[^>]+>', 'useCallback', content)
    
    # ── Remove Readonly<{...}> type from layout.tsx params ──
    content = re.sub(
        r'Readonly<\{\s*children:\s*React\.ReactNode;\s*\}>',
        '',
        content
    )
    
    # ── Remove | null from type unions in variable types ──
    # { name: string; role: string } | null  -> keep as-is for runtime but remove type annotation
    # This is handled by the general type annotation removal above
    
    # ── Remove `import type` statements ──
    content = re.sub(r'^\s*import\s+type\s+\{[^}]*\}\s*from\s*[\'"][^\'"]+[\'"];?\s*$', '', content, flags=re.MULTILINE)
    # Also: import { type Page } from '...' -> import { Page } from '...'
    content = re.sub(r'import\s*\{\s*type\s+(\w+)', r'import { \1', content)
    
    # ── Remove { prop }: { prop: string } patterns ──
    # function Foo({ prop }: { prop: string })  ->  function Foo({ prop })
    # This is tricky - handle common patterns
    content = re.sub(
        r'\(\s*\{([^}]+)\}\s*:\s*\{[^}]+\}\s*\)',
        r'({ \1 })',
        content
    )
    
    # ── Remove : string | null etc from destructured params ──
    # { page }: { page: Page } -> handled above
    
    # ── Remove Metadata type from layout ──
    content = re.sub(r'import\s+type\s*\{\s*Metadata\s*\}\s*from\s*"next";?\s*$', '', content, flags=re.MULTILINE)
    content = re.sub(r':\s*Metadata\s*=', '=', content)
    
    # ── Clean up multiple blank lines ──
    content = re.sub(r'\n{3,}', '\n\n', content)
    
    # ── Remove leftover empty interface blocks ──
    # Sometimes the regex above leaves empty blocks
    content = re.sub(r'^\s*interface\s+\w+\s*\{\s*\}', '', content, flags=re.MULTILINE)
    
    # ── Handle specific patterns ──
    
    # Remove `as Record<string, ...>` type annotations  
    content = re.sub(r':\s*Record<string,\s*[^>]+>', '', content)
    
    # Remove `(index: number, field: keyof ChallanItem, value: string | number)` 
    # -> `(index, field, value)`
    content = re.sub(
        r'\((\w+):\s*number,\s*(\w+):\s*keyof\s+\w+,\s*(\w+):\s*string\s*\|\s*number\)',
        r'(\1, \2, \3)',
        content
    )
    
    # Remove `(index: number)`  ->  `(index)`
    content = re.sub(r'\((\w+):\s*number\)', r'(\1)', content)
    
    # Remove `(challan: ChallanData)` -> `(challan)`
    content = re.sub(r'\((\w+):\s*\w+Data\)', r'(\1)', content)
    
    # Remove `(existingChallans: ChallanData[])` -> `(existingChallans)`
    content = re.sub(r'\((\w+):\s*\w+\[\]\)', r'(\1)', content)
    
    # Remove `: boolean` from function params like `(open: boolean)`
    content = re.sub(r'\((\w+):\s*boolean\)', r'(\1)', content)
    
    # Remove `: string` from function params
    content = re.sub(r'\((\w+):\s*string\)', r'(\1)', content)
    
    # Remove `: number` from function params  
    content = re.sub(r'\((\w+):\s*number\)', r'(\1)', content)
    
    # Handle `(n: number)` in formatters
    content = re.sub(r'\(n:\s*number\)', '(n)', content)
    content = re.sub(r'\(v:\s*number\)', '(v)', content)
    content = re.sub(r'\(d:\s*string\)', '(d)', content)
    content = re.sub(r'\(value:\s*string\)', '(value)', content)
    
    # Remove `: { page: Page }` from component props
    content = re.sub(r'\{(\s*page\s*)\}:\s*\{\s*page:\s*Page\s*\}', r'{\1}', content)
    
    # Remove `: { cx: number; cy: number }` etc.
    content = re.sub(r'\{(\s*\w+\s*)\}:\s*\{[^}]+\}', r'{\1}', content)
    
    # Remove `: { config: KpiCardConfig; onClick: () => void }` etc.
    # These are component prop types - handle them
    content = re.sub(r'\{\s*config,\s*onClick\s*\}:\s*\{\s*config:\s*\w+\s*;\s*onClick:\s*\(\)\s*=>\s*void\s*\}', '{ config, onClick }', content)
    
    # ── Handle specific complex type patterns in dashboard ──
    # Remove interface-like object type from const declaration
    # const kpiCards: KpiCardConfig[] -> const kpiCards
    content = re.sub(r'(const\s+\w+):\s*\w+\[\]', r'\1', content)
    
    # const miniCards: MiniCardConfig[] -> const miniCards
    # Already handled above
    
    # ── Handle `item.grade = value as string` ──
    content = re.sub(r'=\s*value\s+as\s+string', '= value', content)
    content = re.sub(r'=\s*Number\(\s*value\s*\)\s*\|\|\s*0', '= Number(value) || 0', content)
    
    # ── Handle specific `field === 'grade'` patterns ──
    # These are fine as-is since they're runtime checks
    
    # ── Remove `@param {Type}` JSDoc type annotations if any ──
    
    # ── Handle `(cx: number, cy: number, ...)` in renderCustomizedLabel ──
    content = re.sub(
        r'\(\s*\{([^}]+)\}\s*:\s*\{[^}]+\}\s*\)',
        r'({ \1 })',
        content
    )
    
    # ── Handle `(active?, payload?, label?, ...)` ──
    content = re.sub(r'\?\s*:\s*boolean', '?', content)
    content = re.sub(r'\?\s*:\s*Array<[^>]+>', '?', content)
    content = re.sub(r'\?\s*:\s*string', '?', content)
    content = re.sub(r'\?\s*:\s*number', '?', content)
    
    # ── Remove `: Record<string, unknown>` etc ──
    content = re.sub(r':\s*Record<string,\s*unknown>', '', content)
    
    # ── Handle `valuePrefix = '', valueSuffix = ''` with types ──
    content = re.sub(r'(\w+)\?\s*:\s*string\s*=\s*\'\'', r"\1 = ''", content)
    content = re.sub(r'(\w+)\?\s*:\s*string\s*=\s*\'[^\']*\'', r"\1 = ''", content)
    
    # ── Handle event handler types ──
    content = re.sub(r':\s*React\.FormEvent(?:<[^>]+>)?', '', content)
    content = re.sub(r':\s*React\.ChangeEvent<[^>]+>', '', content)
    content = re.sub(r':\s*React\.MouseEvent', '', content)
    
    # ── Handle `(open: boolean)` in setSidebarOpen ──
    # Already handled
    
    # ── Handle `{ name: string; role: string } | null` ──
    content = re.sub(r'\|\s*null', '', content)
    
    # ── Remove type assertions in arrow function params ──
    # (user: { name: string; role: string } | null) -> (user)
    content = re.sub(r'\((\w+):\s*\{[^}]+\}(?:\s*\|\s*null)?\)', r'(\1)', content)
    
    # ── Remove `string | null` from setSelectedConsignment etc ──
    # (id: string | null) -> (id)
    content = re.sub(r'\((\w+):\s*string\s*\|\s*null\)', r'(\1)', content)
    
    # ── Remove `val: boolean` -> `val` ──
    # Already handled
    
    # ── Remove `(q: string)` -> `(q)` ──
    # Already handled
    
    # ── Handle `onNavClick?: () => void` in destructured props ──
    content = re.sub(r'onNavClick\?:\s*\(\)\s*=>\s*void', 'onNavClick', content)
    
    # ── Remove generic from React.Fragment ──
    content = re.sub(r'React\.Fragment', 'React.Fragment', content)
    
    # ── Handle arrow function type annotations in const ──
    # const handleNavClick = useCallback((page: Page) => ..., [deps])
    content = re.sub(r'\((\w+):\s*Page\)', r'(\1)', content)
    
    # ── Handle `(open: boolean)` ──
    # Already handled above
    
    # ── Remove `// ── Types ──` section comments when the types are removed ──
    # Keep them as they are since they're just comments
    
    # ── Handle `formatter: (value: string) => (...)` ──
    content = re.sub(r'formatter=\{?\(?value:\s*string\)?\s*=>', 'formatter={(value) =>', content)
    
    # ── Handle `tickFormatter: (v: number) => ...` ──
    content = re.sub(r'tickFormatter=\{?\(?v:\s*number\)?\s*=>', 'tickFormatter={(v) =>', content)
    
    # ── Remove interface from props like { config, onClick }: { config: ...; onClick: ... } ──
    # This pattern: ({ config, onClick }: { config: KpiCardConfig; onClick: () => void })
    content = re.sub(
        r'\(\s*\{\s*([^}]+)\s*\}\s*:\s*\{[^}]+\}\s*\)',
        r'({ \1 })',
        content
    )
    
    # ── Handle `masterType` prop type ──
    # <Masters masterType={masterType} /> is fine, but the interface needs to be removed
    
    # ── Handle `(challan: ChallanData)` in useCallback ──
    # Already handled
    
    # ── Clean up double spaces that might be left behind ──
    content = re.sub(r'  +', ' ', content)
    
    # ── Remove empty lines at start of file ──
    content = content.lstrip('\n')
    
    # ── Remove `@param` and `@returns` in JSDoc if they reference types ──
    
    return content


def convert_file(filepath):
    """Read a file, convert it, and write it back."""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    converted = remove_typescript(content, os.path.basename(filepath))
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(converted)
    
    print(f"Converted: {filepath}")


def main():
    base = '/home/z/my-project'
    
    # Convert lib files
    convert_file(os.path.join(base, 'src/lib/erp-data.js'))
    convert_file(os.path.join(base, 'src/lib/erp-store.js'))
    
    # Convert component files
    components = [
        'app-shell', 'challan', 'consignment', 'dashboard', 'expenses',
        'login', 'masters', 'notifications', 'reports', 'sales-proceeding',
        'settings', 'stock'
    ]
    for comp in components:
        convert_file(os.path.join(base, 'src/components/erp', f'{comp}.jsx'))


if __name__ == '__main__':
    main()
