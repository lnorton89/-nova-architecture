import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function compareImplementations() {
  console.log('🔍 Starting visual comparison...\n');
  
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
  });
  
  const originalPage = await context.newPage();
  const newPage = await context.newPage();
  
  const baseUrl = 'http://localhost:4321';
  
  console.log('📄 Loading original HTML from server...');
  await originalPage.goto(`${baseUrl}/original.html`, { waitUntil: 'networkidle', timeout: 60000 });
  
  console.log('🚀 Loading new Astro build...');
  await newPage.goto(baseUrl, { waitUntil: 'networkidle', timeout: 60000 });
  
  // Wait for fonts
  await Promise.all([
    originalPage.evaluate(() => document.fonts.ready),
    newPage.evaluate(() => document.fonts.ready),
  ]);
  
  // Additional wait for any remaining JS execution
  await originalPage.waitForTimeout(3000);
  await newPage.waitForTimeout(3000);
  
  // Create test-results directory
  const resultsDir = path.resolve(__dirname, '../test-results');
  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
  }
  
  // Take full page screenshots
  console.log('📸 Taking screenshots...\n');
  await originalPage.screenshot({ path: path.join(resultsDir, 'original-full.png'), fullPage: true });
  await newPage.screenshot({ path: path.join(resultsDir, 'new-full.png'), fullPage: true });
  
  // Extract CSS variables
  console.log('🎨 Comparing CSS variables...\n');
  
  const colorMapping: Record<string, string> = {
    '--bg': '--bg-base',
    '--surface': '--bg-surface',
    '--surface2': '--bg-surface-2',
    '--surface3': '--bg-surface-3',
    '--border': '--border-base',
    '--border2': '--border-light',
    '--text': '--text-base',
    '--text-dim': '--text-dim',
    '--text-mid': '--text-mid',
    '--text-bright': '--text-bright',
    '--r': '--color-red',
    '--o': '--color-orange',
    '--y': '--color-yellow',
    '--g': '--color-green',
    '--b': '--color-blue',
    '--i': '--color-indigo',
    '--v': '--color-violet',
  };
  
  const originalCSS = await originalPage.evaluate((mapping) => {
    const styles = getComputedStyle(document.documentElement);
    const result: Record<string, string> = {};
    for (const [oldVar] of Object.entries(mapping)) {
      result[oldVar] = styles.getPropertyValue(oldVar).trim();
    }
    return result;
  }, colorMapping);
  
  const newCSS = await newPage.evaluate((mapping) => {
    const styles = getComputedStyle(document.documentElement);
    const result: Record<string, string> = {};
    for (const [, newVar] of Object.entries(mapping)) {
      result[newVar] = styles.getPropertyValue(newVar).trim();
    }
    return result;
  }, colorMapping);
  
  console.log('Color Variable Comparison:');
  console.log('='.repeat(80));
  
  const colorDifferences: Array<{
    original: string;
    new: string;
    originalValue: string;
    newValue: string;
    match: boolean;
  }> = [];
  
  for (const [origVar, newVar] of Object.entries(colorMapping)) {
    const origValue = originalCSS[origVar] || 'not found';
    const newValue = newCSS[newVar] || 'not found';
    const match = origValue === newValue;
    
    colorDifferences.push({
      original: origVar,
      new: newVar,
      originalValue: origValue,
      newValue: newValue,
      match,
    });
    
    if (match) {
      console.log(`✅ ${origVar.padEnd(15)} (${origValue.padEnd(10)}) = ${newVar.padEnd(18)} (${newValue})`);
    } else {
      console.log(`❌ ${origVar.padEnd(15)} (${origValue.padEnd(10)}) ≠ ${newVar.padEnd(18)} (${newValue})`);
    }
  }
  
  // Compare actual element styles
  console.log('\n🔍 Comparing element styles...\n');
  
  const elementStyles = await originalPage.evaluate(() => {
    const header = document.querySelector('header');
    const logo = document.querySelector('.logo');
    const sidebar = document.getElementById('sidebar');
    
    return {
      header: header ? {
        bg: getComputedStyle(header).backgroundColor,
        height: getComputedStyle(header).height,
        borderBottom: getComputedStyle(header).borderBottom,
      } : null,
      logo: logo ? {
        fontSize: getComputedStyle(logo).fontSize,
        letterSpacing: getComputedStyle(logo).letterSpacing,
      } : null,
      sidebar: sidebar ? {
        bg: getComputedStyle(sidebar).backgroundColor,
        width: getComputedStyle(sidebar).width,
        borderRight: getComputedStyle(sidebar).borderRight,
      } : null,
    };
  });
  
  const newElementStyles = await newPage.evaluate(() => {
    const header = document.querySelector('header');
    const logo = document.querySelector('.logo');
    const sidebar = document.getElementById('sidebar');
    
    return {
      header: header ? {
        bg: getComputedStyle(header).backgroundColor,
        height: getComputedStyle(header).height,
        borderBottom: getComputedStyle(header).borderBottom,
      } : null,
      logo: logo ? {
        fontSize: getComputedStyle(logo).fontSize,
        letterSpacing: getComputedStyle(logo).letterSpacing,
      } : null,
      sidebar: sidebar ? {
        bg: getComputedStyle(sidebar).backgroundColor,
        width: getComputedStyle(sidebar).width,
        borderRight: getComputedStyle(sidebar).borderRight,
      } : null,
    };
  });
  
  console.log('Header comparison:');
  console.log('  Original:', elementStyles.header);
  console.log('  New:     ', newElementStyles.header);
  
  console.log('\nLogo comparison:');
  console.log('  Original:', elementStyles.logo);
  console.log('  New:     ', newElementStyles.logo);
  
  console.log('\nSidebar comparison:');
  console.log('  Original:', elementStyles.sidebar);
  console.log('  New:     ', newElementStyles.sidebar);
  
  // Save comparison report
  const report = {
    timestamp: new Date().toISOString(),
    colorDifferences,
    summary: {
      total: colorDifferences.length,
      matching: colorDifferences.filter(c => c.match).length,
      different: colorDifferences.filter(c => !c.match).length,
    },
    elementStyles: {
      original: elementStyles,
      new: newElementStyles,
    },
  };
  
  fs.writeFileSync(
    path.join(resultsDir, 'comparison-report.json'),
    JSON.stringify(report, null, 2)
  );
  
  console.log(`\n📊 Summary: ${report.summary.matching}/${report.summary.total} colors match`);
  console.log(`📊 Report saved to: ${path.join(resultsDir, 'comparison-report.json')}`);
  
  await browser.close();
  
  console.log('\n✅ Comparison complete!\n');
  console.log(`📁 Screenshots saved to: ${resultsDir}`);
  
  // Return mismatch count
  const mismatchCount = colorDifferences.filter(c => !c.match).length;
  if (mismatchCount > 0) {
    console.log(`\n⚠️  WARNING: ${mismatchCount} color mismatches found!`);
    console.log('\nTo fix these, update the CSS variables in src/styles/theme.css to match the original values.\n');
  }
}

compareImplementations().catch(console.error);
