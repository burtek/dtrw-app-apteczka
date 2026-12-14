// @ts-nocheck
import path from 'node:path';
import { createCoverageMap } from '@vitest/istanbul-lib-coverage';
import { ReportBase, createContext, create } from '@vitest/istanbul-lib-report';

export default class PerPackageReporter extends ReportBase {
    constructor(opts = {}) {
        super();
        this.packagesDir = path.resolve(opts.packagesDir || 'packages');
        this.byPackage = new Map();
    }
    
    // Called by istanbul-lib-report for every covered file
    onDetail(node) {
        const fc = node.getFileCoverage();
        const rel = path.relative(this.packagesDir, fc.path);
        if (rel.startsWith('..') || path.isAbsolute(rel)) return;
        
        const pkgName = rel.split(path.sep)[0];
        if (!this.byPackage.has(pkgName)) {
            this.byPackage.set(pkgName, createCoverageMap({}));
        }
        this.byPackage.get(pkgName).addFileCoverage(fc);
    }
    
    // Called once all files are visited
    onEnd(_root, context) {
        for (const [pkgName, pkgMap] of this.byPackage.entries()) {
            // 1. Write coverage-final-<pkg>.json (identical schema to built-in 'json' reporter)
            const finalWriter = context.writer.writeFile(`coverage-final-${pkgName}.json`);
            finalWriter.write(JSON.stringify(pkgMap.toJSON()));
            finalWriter.close();
            
            // 2. Write coverage-summary-<pkg>.json (identical schema to built-in 'json-summary' reporter)
            const summary = { total: pkgMap.getCoverageSummary().toJSON() };
            for (const filePath of pkgMap.files()) {
                summary[filePath] = pkgMap.fileCoverageFor(filePath).toSummary().toJSON();
            }
            const summaryWriter = context.writer.writeFile(`coverage-summary-${pkgName}.json`);
            summaryWriter.write(JSON.stringify(summary));
            summaryWriter.close();
        }
    }
}
