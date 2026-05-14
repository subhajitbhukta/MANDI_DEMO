#!/usr/bin/env python3
"""Second pass: fix remaining TypeScript patterns in JSX files."""

import re
import os
import glob

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original = content
    
    # ── Fix import with `type` keyword ──
    # import { useAppStore, type Page } from '...' -> import { useAppStore } from '...'
    content = re.sub(r'\{\s*useAppStore,\s*type\s+Page\s*\}', '{ useAppStore }', content)
    content = re.sub(r'\{\s*type\s+\w+,\s*useAppStore\s*\}', '{ useAppStore }', content)
    
    # ── Remove return type annotations from functions ──
    # ): string {  ->  ) {
    # ): number {  ->  ) {
    # ): boolean {  ->  ) {
    # ): ChallanItem {  ->  ) {
    # ): void  ->  (nothing)
    content = re.sub(r'\):\s*(string|number|boolean|void)\s*\{', ') {', content)
    content = re.sub(r'\):\s*\w+Item\s*\{', ') {', content)
    content = re.sub(r'\):\s*\w+Data\s*\{', ') {', content)
    content = re.sub(r'\):\s*\w+Config\s*\{', ') {', content)
    content = re.sub(r'\):\s*\w+Row\s*\{', ') {', content)
    
    # ── Remove const type annotations with Record ──
    # const x: Record<string, { color: string; icon: ...; ... }> = { ... }
    # This is complex - let me handle it differently
    # const statusConfig: Record<\n  string,\n  { ... }\n> = {
    # Remove the entire : Record<...> part
    
    # Handle multi-line Record type annotations
    # Pattern: const name: Record<\n  ...type...\n> = {
    # We need to find the matching > 
    content = re.sub(
        r'(const\s+\w+):\s*Record<\s*\n\s*string,\s*\n\s*\{[^}]*\}\s*\n\s*>',
        r'\1',
        content,
        flags=re.DOTALL
    )
    
    # Handle single-line Record type annotations
    # const x: Record<string, { ... }> = {
    content = re.sub(
        r'(const\s+\w+):\s*Record<\s*string,\s*\{[^}]*\}\s*>',
        r'\1',
        content
    )
    
    # ── Remove type annotations from object property patterns ──
    # These appear in destructured function params and object types
    # In function params: { labelEn: string, labelHi: string, ... }
    # But we need to be careful not to remove object literal properties
    
    # ── Remove `: string`, `: number`, `: boolean` from destructured params ──
    # These appear inside { } patterns in function signatures
    # Pattern: ({ prop1: string, prop2: number }) -> ({ prop1, prop2 })
    # This is tricky because object destructuring uses the same syntax
    
    # ── Fix specific patterns in dashboard.jsx ──
    # The EarthyTooltip and renderCustomizedLabel have inline type annotations
    # that need to be removed
    
    # Remove type annotations from arrow function params
    # (n: number, decimals = 0) -> (n, decimals = 0)
    content = re.sub(r'\((\w+):\s*number,\s*(\w+)\s*=\s*(\d+)\)', r'(\1, \2 = \3)', content)
    
    # (id: string, field: keyof Type, value: string | number)
    content = re.sub(
        r'\((\w+):\s*string,\s*(\w+):\s*keyof\s+\w+,\s*(\w+):\s*string\s*\|\s*number\)',
        r'(\1, \2, \3)',
        content
    )
    
    # ── Remove remaining simple type annotations from function params ──
    # (typeName): string => -> (typeName) =>
    content = re.sub(r'\((\w+)\):\s*(?:string|number|boolean)\s*=>', r'(\1) =>', content)
    
    # ── Fix `: string | number` in various contexts ──
    # value: string | number  ->  value  (but only in type contexts, not in object literals)
    # This is in destructured params and interface-like patterns
    
    # ── Remove type annotations from multi-line destructured params ──
    # These are patterns like:
    # ({
    #   cx,
    #   cy,
    #   midAngle,
    #   innerRadius,
    #   outerRadius,
    #   percent,
    # }: {
    #   cx: number
    #   cy: number
    #   ...
    # })
    
    # ── Remove `icon` property that looks like a type ──
    # In challan.jsx: { color: string; icon; dotColor: string; label: string }
    # This was already partially processed but icon has no type
    
    # ── Handle the specific complex patterns ──
    # Let me handle each file's remaining issues
    
    # ── Remove `: React.ReactNode` type annotations ──
    content = re.sub(r':\s*React\.ReactNode', '', content)
    
    # ── Remove `: string | number` from function params and destructured ──
    content = re.sub(r':\s*string\s*\|\s*number', '', content)
    
    # ── Remove `: string`, `: number`, `: boolean` after property names in type-like contexts ──
    # Be careful: only remove when followed by newline, comma, or closing brace (type context)
    # Not when followed by = (assignment) or : (object literal value)
    
    # In type/interface-like contexts (multi-line):
    #   propertyName: string\n  ->  propertyName\n
    #   propertyName: number\n  ->  propertyName\n
    #   propertyName: boolean\n  ->  propertyName\n
    
    # Handle property: type patterns that appear in type annotations (not object literals)
    # These appear after removing the `interface` keyword but the properties remain
    # Actually, the interfaces should have been fully removed. Let me check what's left.
    
    # ── Fix remaining `isSelected: boolean` patterns in notifications.jsx ──
    # These might be in partially-removed interface blocks
    content = re.sub(r'^\s*\w+:\s*(?:string|number|boolean)\s*$', '', content, flags=re.MULTILINE)
    
    # ── Fix `icon?` patterns (optional properties) ──
    content = re.sub(r'^\s*icon\?:\s*React\.ReactNode\s*$', '', content, flags=re.MULTILINE)
    
    # ── Fix `label: string` in what was a type block ──
    # Pattern: lines with just `propertyName: type` that are remnants of removed interfaces
    content = re.sub(r'^\s*(?:label|value|id|name|cx|cy|midAngle|innerRadius|outerRadius|percent|config|isSelected):\s*(?:string|number|boolean|KpiCardConfig|MiniCardConfig)\s*$', '', content, flags=re.MULTILINE)
    
    # ── Clean up: Remove multiple blank lines ──
    content = re.sub(r'\n{3,}', '\n\n', content)
    
    # ── Fix specific remaining patterns ──
    
    # Handle `as const` - keep it, it's valid JS with modern parsers
    
    # Remove `ChallanItem` and similar type references that aren't imports
    # These appear as return type annotations or variable type annotations
    
    # ── Handle the `Record<string, ...>` that spans multiple lines in challan.jsx ──
    # Let me check if the statusConfig type was removed properly
    
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed: {filepath}")
    else:
        print(f"No changes: {filepath}")


def main():
    base = '/home/z/my-project'
    files = glob.glob(os.path.join(base, 'src/components/erp/*.jsx'))
    for f in sorted(files):
        process_file(f)


if __name__ == '__main__':
    main()
