import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, AlertTriangle, Wrench, Clock, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { vehicleIssuesDB, searchIssuesByTerm } from '@/data/mockDatabase';
import type { VehicleIssue } from '@/types/database.types';
import { useNavigate } from 'react-router-dom';

export function IssuesDatabase() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [filteredIssues, setFilteredIssues] = useState<VehicleIssue[]>(vehicleIssuesDB);
  const navigate = useNavigate();

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    applyFilters(term, selectedSeverity);
  };

  const handleSeverityFilter = (severity: string) => {
    setSelectedSeverity(severity);
    applyFilters(searchTerm, severity);
  };

  const applyFilters = (term: string, severity: string) => {
    let results = vehicleIssuesDB;

    if (term.trim()) {
      results = searchIssuesByTerm(term);
    }

    if (severity !== 'all') {
      results = results.filter(issue => issue.severity === severity);
    }

    setFilteredIssues(results);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-destructive';
      case 'medium': return 'bg-warning';
      case 'low': return 'bg-success';
      default: return 'bg-muted';
    }
  };

  const handleIssueClick = (issue: VehicleIssue) => {
    navigate(`/diagnosis?q=${encodeURIComponent(issue.issue_name)}`);
  };

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Browse <span className="text-gradient">Common Issues</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Search our database of vehicle problems and solutions
          </p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto mb-8"
        >
          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by component, issue, or description..."
              className="w-full h-12 pl-12 pr-4 rounded-xl border-2 border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
            />
          </div>

          {/* Severity Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground mr-2">Filter by severity:</span>
            {['all', 'critical', 'high', 'medium', 'low'].map((severity) => (
              <button
                key={severity}
                onClick={() => handleSeverityFilter(severity)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  selectedSeverity === severity
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-primary/10'
                }`}
              >
                {severity.charAt(0).toUpperCase() + severity.slice(1)}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Results Count */}
        <div className="max-w-4xl mx-auto mb-4">
          <p className="text-sm text-muted-foreground">
            Found {filteredIssues.length} issue{filteredIssues.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Issues Grid */}
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-4">
          {filteredIssues.map((issue, index) => (
            <motion.div
              key={issue.issue_id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              viewport={{ once: true }}
              onClick={() => handleIssueClick(issue)}
              className="group p-5 rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`w-2 h-2 rounded-full ${getSeverityColor(issue.severity)}`} />
                    <span className="text-xs text-muted-foreground capitalize">{issue.severity} severity</span>
                    {issue.danger_alert && (
                      <AlertTriangle className="w-4 h-4 text-destructive" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {issue.issue_name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">{issue.component_name}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>

              <p className="text-sm text-muted-foreground mb-4 overflow-hidden" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                {issue.cause_description}
              </p>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>{issue.difficulty}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{issue.estimated_time}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>{issue.repair_steps.length} steps</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* No Results */}
        {filteredIssues.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No issues found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search or filters
            </p>
            <Button onClick={() => { setSearchTerm(''); setSelectedSeverity('all'); setFilteredIssues(vehicleIssuesDB); }}>
              Clear Filters
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
