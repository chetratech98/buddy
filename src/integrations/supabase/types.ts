export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ai_usage_log: {
        Row: {
          completion_tokens: number
          created_at: string
          est_cost_usd: number
          function_name: string
          id: string
          image_count: number
          kind: string
          model: string
          post_id: string | null
          prompt_tokens: number
          purpose: string
          user_id: string | null
        }
        Insert: {
          completion_tokens?: number
          created_at?: string
          est_cost_usd?: number
          function_name: string
          id?: string
          image_count?: number
          kind: string
          model: string
          post_id?: string | null
          prompt_tokens?: number
          purpose: string
          user_id?: string | null
        }
        Update: {
          completion_tokens?: number
          created_at?: string
          est_cost_usd?: number
          function_name?: string
          id?: string
          image_count?: number
          kind?: string
          model?: string
          post_id?: string | null
          prompt_tokens?: number
          purpose?: string
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_role: string
          actor_user_id: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json
        }
        Insert: {
          action: string
          actor_role: string
          actor_user_id: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json
        }
        Update: {
          action?: string
          actor_role?: string
          actor_user_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          category: string | null
          content: string
          created_at: string
          excerpt: string | null
          featured_image_url: string | null
          id: string
          keywords: string[] | null
          og_image_prompt: string | null
          platform_medium: boolean | null
          platform_status: Json | null
          platform_wordpress: boolean | null
          published_at: string | null
          scheduled_at: string | null
          seo_description: string | null
          seo_title: string | null
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image_url?: string | null
          id?: string
          keywords?: string[] | null
          og_image_prompt?: string | null
          platform_medium?: boolean | null
          platform_status?: Json | null
          platform_wordpress?: boolean | null
          published_at?: string | null
          scheduled_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image_url?: string | null
          id?: string
          keywords?: string[] | null
          og_image_prompt?: string | null
          platform_medium?: boolean | null
          platform_status?: Json | null
          platform_wordpress?: boolean | null
          published_at?: string | null
          scheduled_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      content_plans: {
        Row: {
          created_at: string
          days: number
          id: string
          items: Json
          keywords: string[]
          long_tail_keywords: string[]
          niche: string
          tone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          days?: number
          id?: string
          items?: Json
          keywords?: string[]
          long_tail_keywords?: string[]
          niche: string
          tone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          days?: number
          id?: string
          items?: Json
          keywords?: string[]
          long_tail_keywords?: string[]
          niche?: string
          tone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_blog_generator_runs: {
        Row: {
          created_at: string
          failed: number
          generated: number
          heldDuplicate: number
          id: string
          skippedAlreadyPosted: number
          skippedNotPublishDay: number
          skippedNoItemForDay: number
          skippedQuota: number
          success: boolean
          usersWithPlans: number
        }
        Insert: {
          created_at?: string
          failed?: number
          generated?: number
          heldDuplicate?: number
          id?: string
          skippedAlreadyPosted?: number
          skippedNotPublishDay?: number
          skippedNoItemForDay?: number
          skippedQuota?: number
          success?: boolean
          usersWithPlans?: number
        }
        Update: {
          created_at?: string
          failed?: number
          generated?: number
          heldDuplicate?: number
          id?: string
          skippedAlreadyPosted?: number
          skippedNotPublishDay?: number
          skippedNoItemForDay?: number
          skippedQuota?: number
          success?: boolean
          usersWithPlans?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          auto_publish_enabled: boolean
          avatar_url: string | null
          brand_voice: string | null
          business_model: string | null
          content_language: string
          created_at: string
          differentiators: string[]
          display_name: string | null
          founded_year: string | null
          icp: string | null
          id: string
          keywords: string[] | null
          main_cta: string | null
          medium_author_id: string | null
          medium_integration_token: string | null
          niche: string | null
          offers: string[]
          org_goals: string | null
          org_vision: string | null
          publish_days_of_week: number[]
          regions: string[]
          require_review_before_publish: boolean
          role: string
          team_expertise: string[]
          top_services: string[]
          trust_assets: string[]
          updated_at: string
          user_id: string
          value_proposition: string | null
          website_url: string | null
          wp_app_password: string | null
          wp_url: string | null
          wp_username: string | null
        }
        Insert: {
          auto_publish_enabled?: boolean
          avatar_url?: string | null
          brand_voice?: string | null
          business_model?: string | null
          content_language?: string
          created_at?: string
          differentiators?: string[]
          display_name?: string | null
          founded_year?: string | null
          icp?: string | null
          id?: string
          keywords?: string[] | null
          main_cta?: string | null
          medium_author_id?: string | null
          medium_integration_token?: string | null
          niche?: string | null
          offers?: string[]
          org_goals?: string | null
          org_vision?: string | null
          publish_days_of_week?: number[]
          regions?: string[]
          require_review_before_publish?: boolean
          role?: string
          team_expertise?: string[]
          top_services?: string[]
          trust_assets?: string[]
          updated_at?: string
          user_id: string
          value_proposition?: string | null
          website_url?: string | null
          wp_app_password?: string | null
          wp_url?: string | null
          wp_username?: string | null
        }
        Update: {
          auto_publish_enabled?: boolean
          avatar_url?: string | null
          brand_voice?: string | null
          business_model?: string | null
          content_language?: string
          created_at?: string
          differentiators?: string[]
          display_name?: string | null
          founded_year?: string | null
          icp?: string | null
          id?: string
          keywords?: string[] | null
          main_cta?: string | null
          medium_author_id?: string | null
          medium_integration_token?: string | null
          niche?: string | null
          offers?: string[]
          org_goals?: string | null
          org_vision?: string | null
          publish_days_of_week?: number[]
          regions?: string[]
          require_review_before_publish?: boolean
          role?: string
          team_expertise?: string[]
          top_services?: string[]
          trust_assets?: string[]
          updated_at?: string
          user_id?: string
          value_proposition?: string | null
          website_url?: string | null
          wp_app_password?: string | null
          wp_url?: string | null
          wp_username?: string | null
        }
        Relationships: []
      }
      rank_tracker_runs: {
        Row: {
          created_at: string
          id: string
          keywords_checked: number
          posts_checked: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          keywords_checked?: number
          posts_checked?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          keywords_checked?: number
          posts_checked?: number
          user_id?: string
        }
        Relationships: []
      }
      serp_analyses: {
        Row: {
          analysis: Json
          created_at: string
          id: string
          keywords: string[]
          niche: string
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis?: Json
          created_at?: string
          id?: string
          keywords?: string[]
          niche: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis?: Json
          created_at?: string
          id?: string
          keywords?: string[]
          niche?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wordpress_sites: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          name: string
          org_id: string | null
          updated_at: string
          user_id: string | null
          wp_app_password_enc: string | null
          wp_url: string
          wp_username: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          name: string
          org_id?: string | null
          updated_at?: string
          user_id?: string | null
          wp_app_password_enc?: string | null
          wp_url: string
          wp_username: string
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          org_id?: string | null
          updated_at?: string
          user_id?: string | null
          wp_app_password_enc?: string | null
          wp_url?: string
          wp_username?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invite: { Args: { p_token: string }; Returns: string }
      get_invite: {
        Args: { p_token: string }
        Returns: { org_name: string; invited_email: string; role: string; expires_at: string }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
