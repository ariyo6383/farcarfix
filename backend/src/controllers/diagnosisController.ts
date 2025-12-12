import { Request, Response } from 'express';
import { UserReport, VehicleIssue, FlaggedUpload } from '../models';
import { aiDiagnosisService } from '../services/aiDiagnosisService';
import { imageValidationService } from '../services/imageValidationService';
import { logger } from '../utils/logger';

export class DiagnosisController {
  /**
   * Upload image and get AI diagnosis
   */
  async uploadAndDiagnose(req: Request, res: Response): Promise<void> {
    try {
      const { user_description, location_lat, location_long } = req.body;
      const userId = req.user?.user_id;
      const imageFile = req.file;

      if (!imageFile) {
        res.status(400).json({ error: 'No image file provided' });
        return;
      }

      if (!userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      // Validate image quality and content
      const validation = await imageValidationService.validateImage(imageFile.buffer);
      
      if (!validation.isValid) {
        // Flag the upload
        await FlaggedUpload.create({
          user_id: userId,
          image_url: imageFile.filename,
          reason: validation.reason || 'Invalid image',
          reason_category: validation.category,
          ai_detection_confidence: validation.confidence,
          flagged_by: 'system'
        });

        res.status(400).json({
          error: 'Image validation failed',
          reason: validation.reason,
          category: validation.category
        });
        return;
      }

      // Upload image to cloud storage (S3/CloudStorage)
      const imageUrl = await imageValidationService.uploadImage(imageFile);

      // Get AI diagnosis
      const diagnosis = await aiDiagnosisService.diagnoseIssue(imageFile.buffer, user_description);

      // Create user report
      const report = await UserReport.create({
        user_id: userId,
        image_url: imageUrl,
        predicted_issue_id: diagnosis.issue_id,
        ai_confidence_score: diagnosis.confidence,
        user_description,
        detected_component: diagnosis.component,
        location_lat: location_lat ? parseFloat(location_lat) : undefined,
        location_long: location_long ? parseFloat(location_long) : undefined,
        status: 'pending'
      });

      // Fetch full issue details
      const issue = diagnosis.issue_id 
        ? await VehicleIssue.findByPk(diagnosis.issue_id)
        : null;

      res.status(201).json({
        success: true,
        report_id: report.report_id,
        diagnosis: {
          component: diagnosis.component,
          issue: issue ? {
            issue_id: issue.issue_id,
            issue_name: issue.issue_name,
            cause_description: issue.cause_description,
            repair_steps: issue.repair_steps,
            severity_level: issue.severity_level,
            danger_alert: issue.danger_alert,
            estimated_cost: {
              min: issue.estimated_cost_min,
              max: issue.estimated_cost_max
            },
            estimated_time_minutes: issue.estimated_time_minutes
          } : null,
          confidence: diagnosis.confidence,
          alternative_issues: diagnosis.alternatives
        }
      });
    } catch (error) {
      logger.error('Error in uploadAndDiagnose:', error);
      res.status(500).json({ error: 'Failed to process diagnosis' });
    }
  }

  /**
   * Get diagnosis by report ID
   */
  async getDiagnosisByReportId(req: Request, res: Response): Promise<void> {
    try {
      const { reportId } = req.params;
      const userId = req.user?.user_id;

      const report = await UserReport.findOne({
        where: { report_id: reportId, user_id: userId },
        include: [
          {
            model: VehicleIssue,
            as: 'predicted_issue'
          }
        ]
      });

      if (!report) {
        res.status(404).json({ error: 'Report not found' });
        return;
      }

      res.json({
        success: true,
        report: {
          report_id: report.report_id,
          image_url: report.image_url,
          user_description: report.user_description,
          detected_component: report.detected_component,
          confidence: report.ai_confidence_score,
          status: report.status,
          upload_timestamp: report.upload_timestamp,
          issue: report.predicted_issue
        }
      });
    } catch (error) {
      logger.error('Error in getDiagnosisByReportId:', error);
      res.status(500).json({ error: 'Failed to fetch diagnosis' });
    }
  }

  /**
   * Get user's diagnosis history
   */
  async getUserDiagnosisHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.user_id;
      const { page = 1, limit = 10, status } = req.query;

      const offset = (Number(page) - 1) * Number(limit);
      const whereClause: any = { user_id: userId };
      
      if (status) {
        whereClause.status = status;
      }

      const { rows: reports, count } = await UserReport.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: VehicleIssue,
            as: 'predicted_issue'
          }
        ],
        order: [['upload_timestamp', 'DESC']],
        limit: Number(limit),
        offset
      });

      res.json({
        success: true,
        reports,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit))
        }
      });
    } catch (error) {
      logger.error('Error in getUserDiagnosisHistory:', error);
      res.status(500).json({ error: 'Failed to fetch diagnosis history' });
    }
  }

  /**
   * Search vehicle issues
   */
  async searchIssues(req: Request, res: Response): Promise<void> {
    try {
      const { query, component, severity } = req.query;

      const whereClause: any = { is_active: true };

      if (component) {
        whereClause.component_name = component;
      }

      if (severity) {
        whereClause.severity_level = severity;
      }

      const issues = await VehicleIssue.findAll({
        where: whereClause,
        order: [['severity_level', 'DESC']]
      });

      // If query provided, filter by keywords
      let filteredIssues = issues;
      if (query) {
        const searchTerm = String(query).toLowerCase();
        filteredIssues = issues.filter(issue => 
          issue.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm)) ||
          issue.issue_name.toLowerCase().includes(searchTerm) ||
          issue.component_name.toLowerCase().includes(searchTerm)
        );
      }

      res.json({
        success: true,
        issues: filteredIssues,
        count: filteredIssues.length
      });
    } catch (error) {
      logger.error('Error in searchIssues:', error);
      res.status(500).json({ error: 'Failed to search issues' });
    }
  }

  /**
   * Get issue details by ID
   */
  async getIssueById(req: Request, res: Response): Promise<void> {
    try {
      const { issueId } = req.params;

      const issue = await VehicleIssue.findByPk(issueId);

      if (!issue) {
        res.status(404).json({ error: 'Issue not found' });
        return;
      }

      res.json({
        success: true,
        issue
      });
    } catch (error) {
      logger.error('Error in getIssueById:', error);
      res.status(500).json({ error: 'Failed to fetch issue details' });
    }
  }
}

export const diagnosisController = new DiagnosisController();
