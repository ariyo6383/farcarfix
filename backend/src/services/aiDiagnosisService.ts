import axios from 'axios';
import { VehicleIssue } from '../models';
import { logger } from '../utils/logger';
import { Op } from 'sequelize';

interface DiagnosisResult {
  component: string;
  issue_id?: string;
  confidence: number;
  alternatives?: Array<{
    issue_id: string;
    issue_name: string;
    confidence: number;
  }>;
}

class AIDiagnosisService {
  private openaiApiKey: string;
  private openaiEndpoint: string;

  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    this.openaiEndpoint = 'https://api.openai.com/v1/chat/completions';
  }

  /**
   * Diagnose vehicle issue from image and description
   */
  async diagnoseIssue(imageBuffer: Buffer, userDescription?: string): Promise<DiagnosisResult> {
    try {
      // Convert image to base64
      const base64Image = imageBuffer.toString('base64');

      // Call OpenAI Vision API
      const response = await axios.post(
        this.openaiEndpoint,
        {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are an expert automotive diagnostic AI. Analyze vehicle images and identify:
1. The vehicle component visible in the image
2. Any visible issues or problems
3. Severity of the issue
Return your response in JSON format with: component_name, issue_description, severity (low/medium/high), confidence_score (0-1)`
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: userDescription 
                    ? `User description: ${userDescription}\n\nAnalyze this vehicle image and identify the component and any issues.`
                    : 'Analyze this vehicle image and identify the component and any issues.'
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`
                  }
                }
              ]
            }
          ],
          max_tokens: 500,
          temperature: 0.3
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiResponse = response.data.choices[0].message.content;
      logger.info('AI Diagnosis Response:', aiResponse);

      // Parse AI response
      let parsedResponse;
      try {
        parsedResponse = JSON.parse(aiResponse);
      } catch {
        // If not JSON, extract information from text
        parsedResponse = this.parseTextResponse(aiResponse);
      }

      // Match with database issues
      const matchedIssue = await this.matchIssueFromDatabase(
        parsedResponse.component_name,
        parsedResponse.issue_description,
        userDescription
      );

      return {
        component: parsedResponse.component_name || 'unknown',
        issue_id: matchedIssue?.issue_id,
        confidence: parsedResponse.confidence_score || 0.7,
        alternatives: matchedIssue?.alternatives
      };
    } catch (error) {
      logger.error('Error in AI diagnosis:', error);
      
      // Fallback to keyword matching if AI fails
      if (userDescription) {
        return await this.fallbackDiagnosis(userDescription);
      }

      throw new Error('Failed to diagnose issue');
    }
  }

  /**
   * Match issue from database based on component and description
   */
  private async matchIssueFromDatabase(
    component: string,
    issueDescription: string,
    userDescription?: string
  ): Promise<{ issue_id: string; alternatives?: any[] } | null> {
    try {
      // Search for matching issues
      const searchText = `${component} ${issueDescription} ${userDescription || ''}`.toLowerCase();
      
      const issues = await VehicleIssue.findAll({
        where: {
          is_active: true,
          [Op.or]: [
            { component_name: { [Op.iLike]: `%${component}%` } },
            { issue_name: { [Op.iLike]: `%${issueDescription}%` } }
          ]
        },
        limit: 5
      });

      if (issues.length === 0) {
        return null;
      }

      // Score each issue based on keyword matching
      const scoredIssues = issues.map(issue => {
        let score = 0;
        const keywords = issue.keywords || [];
        
        keywords.forEach(keyword => {
          if (searchText.includes(keyword.toLowerCase())) {
            score += 1;
          }
        });

        // Boost score if component matches exactly
        if (issue.component_name.toLowerCase() === component.toLowerCase()) {
          score += 5;
        }

        return {
          issue,
          score
        };
      });

      // Sort by score
      scoredIssues.sort((a, b) => b.score - a.score);

      const bestMatch = scoredIssues[0];
      const alternatives = scoredIssues.slice(1, 4).map(item => ({
        issue_id: item.issue.issue_id,
        issue_name: item.issue.issue_name,
        confidence: Math.min(0.9, item.score / (bestMatch.score || 1))
      }));

      return {
        issue_id: bestMatch.issue.issue_id,
        alternatives
      };
    } catch (error) {
      logger.error('Error matching issue from database:', error);
      return null;
    }
  }

  /**
   * Fallback diagnosis using keyword matching
   */
  private async fallbackDiagnosis(description: string): Promise<DiagnosisResult> {
    const searchText = description.toLowerCase();
    
    // Common component keywords
    const componentMap: Record<string, string[]> = {
      engine: ['engine', 'motor', 'start', 'crank'],
      tire: ['tire', 'wheel', 'flat', 'puncture'],
      battery: ['battery', 'dead', 'charge', 'electrical'],
      brakes: ['brake', 'stop', 'squeak', 'grinding'],
      transmission: ['transmission', 'gear', 'shift']
    };

    let detectedComponent = 'unknown';
    for (const [component, keywords] of Object.entries(componentMap)) {
      if (keywords.some(keyword => searchText.includes(keyword))) {
        detectedComponent = component;
        break;
      }
    }

    // Find matching issue
    const issues = await VehicleIssue.findAll({
      where: {
        is_active: true,
        component_name: detectedComponent
      },
      limit: 3
    });

    return {
      component: detectedComponent,
      issue_id: issues[0]?.issue_id,
      confidence: 0.6,
      alternatives: issues.slice(1).map(issue => ({
        issue_id: issue.issue_id,
        issue_name: issue.issue_name,
        confidence: 0.5
      }))
    };
  }

  /**
   * Parse text response from AI
   */
  private parseTextResponse(text: string): any {
    const componentMatch = text.match(/component[:\s]+([a-z]+)/i);
    const issueMatch = text.match(/issue[:\s]+([^.]+)/i);
    const confidenceMatch = text.match(/confidence[:\s]+([0-9.]+)/i);

    return {
      component_name: componentMatch?.[1] || 'unknown',
      issue_description: issueMatch?.[1] || '',
      confidence_score: confidenceMatch ? parseFloat(confidenceMatch[1]) : 0.7
    };
  }
}

export const aiDiagnosisService = new AIDiagnosisService();
