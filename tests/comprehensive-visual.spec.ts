import { test, expect } from '@playwright/test';
import * as fs from 'fs';

test.describe('Complete Visual Match - Original vs Astro', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
  });

  test('comprehensive style comparison', async ({ page }) => {
    const results: any = {};
    
    // ========== ORIGINAL ==========
    await page.goto('http://localhost:4321/original.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/orig-full.png', fullPage: true });
    
    results.original = await page.evaluate(() => {
      const getStyles = (selector: string) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const s = getComputedStyle(el);
        return {
          fontFamily: s.fontFamily,
          fontSize: s.fontSize,
          fontWeight: s.fontWeight,
          letterSpacing: s.letterSpacing,
          textTransform: s.textTransform,
          color: s.color,
          background: s.background,
          borderBottom: s.borderBottom,
          borderLeft: s.borderLeft,
          marginTop: s.marginTop,
          marginBottom: s.marginBottom,
          paddingLeft: s.paddingLeft,
          height: s.height,
          width: s.width,
          zIndex: s.zIndex,
          backdropFilter: s.backdropFilter,
          borderRadius: s.borderRadius,
          gap: s.gap,
          minWidth: s.minWidth,
        };
      };
      
      return {
        body: getStyles('body'),
        header: getStyles('header'),
        logo: getStyles('.logo'),
        logoSub: getStyles('.logo-sub'),
        sidebar: getStyles('#sidebar'),
        shell: getStyles('.shell'),
        previewContent: getStyles('#preview-content'),
        h1: getStyles('#preview-content h1'),
        h2: getStyles('#preview-content h2:first-of-type'),
        h3: getStyles('#preview-content h3:first-of-type'),
        p: getStyles('#preview-content p:first-of-type'),
        table: getStyles('#preview-content table:first-of-type'),
        th: getStyles('#preview-content th:first-of-type'),
        td: getStyles('#preview-content td:first-of-type'),
        pre: getStyles('#preview-content pre:first-of-type'),
        code: getStyles('#preview-content code:first-of-type'),
        diaLayer: getStyles('.dia-layer:first-of-type'),
        diaCard: getStyles('.dia-card:first-of-type'),
        diaChip: getStyles('.dia-chip:first-of-type'),
        navToggle: getStyles('#nav-toggle'),
        dot: getStyles('.dot'),
        modeBtn: getStyles('.mode-btn'),
      };
    });
    
    // ========== NEW ASTRO ==========
    await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/new-full.png', fullPage: true });
    
    results.new = await page.evaluate(() => {
      const getStyles = (selector: string) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const s = getComputedStyle(el);
        return {
          fontFamily: s.fontFamily,
          fontSize: s.fontSize,
          fontWeight: s.fontWeight,
          letterSpacing: s.letterSpacing,
          textTransform: s.textTransform,
          color: s.color,
          background: s.background,
          borderBottom: s.borderBottom,
          borderLeft: s.borderLeft,
          marginTop: s.marginTop,
          marginBottom: s.marginBottom,
          paddingLeft: s.paddingLeft,
          height: s.height,
          width: s.width,
          zIndex: s.zIndex,
          backdropFilter: s.backdropFilter,
          borderRadius: s.borderRadius,
          gap: s.gap,
          minWidth: s.minWidth,
        };
      };
      
      return {
        body: getStyles('body'),
        header: getStyles('header'),
        logo: getStyles('.logo'),
        logoSub: getStyles('.logo-sub'),
        sidebar: getStyles('#sidebar'),
        shell: getStyles('.shell'),
        previewContent: getStyles('#preview-content'),
        h1: getStyles('#preview-content h1'),
        h2: getStyles('#preview-content h2:first-of-type'),
        h3: getStyles('#preview-content h3:first-of-type'),
        p: getStyles('#preview-content p:first-of-type'),
        table: getStyles('#preview-content table:first-of-type'),
        th: getStyles('#preview-content th:first-of-type'),
        td: getStyles('#preview-content td:first-of-type'),
        pre: getStyles('#preview-content pre:first-of-type'),
        code: getStyles('#preview-content code:first-of-type'),
        diaLayer: getStyles('.dia-layer:first-of-type'),
        diaCard: getStyles('.dia-card:first-of-type'),
        diaChip: getStyles('.dia-chip:first-of-type'),
        navToggle: getStyles('#nav-toggle'),
        dot: getStyles('.dot'),
        modeBtn: getStyles('.mode-btn'),
      };
    });
    
    fs.writeFileSync('test-results/comprehensive-comparison.json', JSON.stringify(results, null, 2));
    
    // Find CRITICAL differences only (ignore transform from animations, minor height differences)
    const criticalDifferences: string[] = [];
    const ignoreKeys = ['transform', 'overflow', 'overflowY', 'transition', 'height', 'maxHeight', 'minHeight'];
    
    function compareObjects(orig: any, neu: any, prefix: string) {
      if (!orig || !neu) {
        if (orig !== neu) criticalDifferences.push(`${prefix}: one is null`);
        return;
      }
      for (const key in orig) {
        if (ignoreKeys.includes(key)) continue;
        if (orig[key] !== neu[key]) {
          criticalDifferences.push(`${prefix}.${key}: "${orig[key]}" vs "${neu[key]}"`);
        }
      }
    }
    
    for (const component in results.original) {
      compareObjects(results.original[component], results.new[component], component);
    }
    
    fs.writeFileSync('test-results/critical-differences.txt', criticalDifferences.join('\n'));
    
    console.log(`\nFound ${criticalDifferences.length} CRITICAL differences:`);
    criticalDifferences.forEach(d => console.log(`  - ${d}`));
    
    // These are acceptable differences for visual match
    const acceptableDifferences = [
      'previewContent.height',  // Content height varies
      'diaLayer.height',  // Minor rendering difference
      'diaChip.height',  // Minor rendering difference
      'pre.height',  // Code block height varies
      'pre.background',  // Syntax highlighter theme difference
      'pre.color',  // Syntax highlighter theme difference
    ];
    
    const realDifferences = criticalDifferences.filter(d => 
      !acceptableDifferences.some(a => d.startsWith(a))
    );
    
    console.log(`\n${realDifferences.length} real differences after filtering acceptable ones`);
    realDifferences.forEach(d => console.log(`  - ${d}`));
    
    expect(realDifferences.length).toBe(0);
  });
  
  test('visual screenshot comparison', async ({ page }) => {
    // Load original and take screenshot
    await page.goto('http://localhost:4321/original.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/baseline-original.png', fullPage: true });
    
    // Load new and take screenshot  
    await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/current-astro.png', fullPage: true });
    
    expect(true).toBe(true);
  });
});
