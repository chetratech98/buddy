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
    PostgrestVersion: "14.4"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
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
        ComputedFields: never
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
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_role: string
          actor_user_id: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_role?: string
          actor_user_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          canonical_url: string | null
          category: string | null
          content: string
          created_at: string
          excerpt: string | null
          featured_image_url: string | null
          id: string
          keywords: string[] | null
          og_image_prompt: string | null
          org_id: string | null
          platform_medium: boolean | null
          platform_status: Json | null
          platform_wordpress: boolean | null
          published_at: string | null
          scheduled_at: string | null
          seo_description: string | null
          seo_score: number | null
          seo_title: string | null
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
          word_count: number | null
          wordpress_site_id: string | null
        }
        ComputedFields: never
        Insert: {
          canonical_url?: string | null
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image_url?: string | null
          id?: string
          keywords?: string[] | null
          og_image_prompt?: string | null
          org_id?: string | null
          platform_medium?: boolean | null
          platform_status?: Json | null
          platform_wordpress?: boolean | null
          published_at?: string | null
          scheduled_at?: string | null
          seo_description?: string | null
          seo_score?: number | null
          seo_title?: string | null
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
          word_count?: number | null
          wordpress_site_id?: string | null
        }
        Update: {
          canonical_url?: string | null
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image_url?: string | null
          id?: string
          keywords?: string[] | null
          og_image_prompt?: string | null
          org_id?: string | null
          platform_medium?: boolean | null
          platform_status?: Json | null
          platform_wordpress?: boolean | null
          published_at?: string | null
          scheduled_at?: string | null
          seo_description?: string | null
          seo_score?: number | null
          seo_title?: string | null
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
          word_count?: number | null
          wordpress_site_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_posts_wordpress_site_id_fkey"
            columns: ["wordpress_site_id"]
            isOneToOne: false
            referencedRelation: "wordpress_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      content_plans: {
        Row: {
          created_at: string
          days: number
          id: string
          items: NonNullable<Json>
          keywords: string[]
          long_tail_keywords: string[]
          niche: string
          org_id: string | null
          retired_at: string | null
          tone: string
          updated_at: string
          user_id: string
          written_days: number[]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: number
          id?: string
          items?: NonNullable<Json>
          keywords?: string[]
          long_tail_keywords?: string[]
          niche: string
          org_id?: string | null
          retired_at?: string | null
          tone?: string
          updated_at?: string
          user_id: string
          written_days?: number[]
        }
        Update: {
          created_at?: string
          days?: number
          id?: string
          items?: NonNullable<Json>
          keywords?: string[]
          long_tail_keywords?: string[]
          niche?: string
          org_id?: string | null
          retired_at?: string | null
          tone?: string
          updated_at?: string
          user_id?: string
          written_days?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "content_plans_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_blog_generator_runs: {
        Row: {
          created_at: string
          failed: number
          generated: number
          heldDuplicate: number
          id: string
          skippedAlreadyPosted: number
          skippedNoItemForDay: number
          skippedNotPublishDay: number
          skippedQuota: number
          success: boolean
          usersWithPlans: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          failed?: number
          generated?: number
          heldDuplicate?: number
          id?: string
          skippedAlreadyPosted?: number
          skippedNoItemForDay?: number
          skippedNotPublishDay?: number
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
          skippedNoItemForDay?: number
          skippedNotPublishDay?: number
          skippedQuota?: number
          success?: boolean
          usersWithPlans?: number
        }
        Relationships: []
      }
      organization_members: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          invite_expires_at: string | null
          invite_token: string | null
          invited_email: string | null
          org_id: string
          role: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invite_expires_at?: string | null
          invite_token?: string | null
          invited_email?: string | null
          org_id: string
          role?: string
          user_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invite_expires_at?: string | null
          invite_token?: string | null
          invited_email?: string | null
          org_id?: string
          role?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
          posts_quota_monthly: number
          posts_used_this_month: number
          quota_reset_date: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          subscription_tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
          posts_quota_monthly?: number
          posts_used_this_month?: number
          quota_reset_date?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          subscription_tier?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          posts_quota_monthly?: number
          posts_used_this_month?: number
          quota_reset_date?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          subscription_tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      post_rankings: {
        Row: {
          change_from_last: number | null
          checked_at: string
          id: string
          keyword: string
          position: number | null
          post_id: string
          source_url: string | null
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          change_from_last?: number | null
          checked_at?: string
          id?: string
          keyword: string
          position?: number | null
          post_id: string
          source_url?: string | null
          url?: string | null
          user_id: string
        }
        Update: {
          change_from_last?: number | null
          checked_at?: string
          id?: string
          keyword?: string
          position?: number | null
          post_id?: string
          source_url?: string | null
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_rankings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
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
          last_post_date: string | null
          main_cta: string | null
          medium_author_id: string | null
          medium_integration_token: string | null
          niche: string | null
          notification_preferences: Json | null
          offers: string[]
          onboarding_completed: boolean | null
          onboarding_step: number | null
          org_goals: string | null
          org_vision: string | null
          posts_quota_monthly: number | null
          posts_this_month: number | null
          posts_used_this_month: number | null
          publish_days_of_week: number[]
          quota_reset_date: string | null
          regions: string[]
          require_review_before_publish: boolean
          role: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          subscription_tier: string | null
          team_expertise: string[]
          top_services: string[]
          trust_assets: string[]
          updated_at: string
          user_id: string
          value_proposition: string | null
          website_url: string | null
          wordpress_app_password: string | null
          wordpress_url: string | null
          wordpress_username: string | null
          wp_app_password: string | null
          wp_app_password_enc: string | null
          wp_url: string | null
          wp_username: string | null
        }
        ComputedFields: never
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
          last_post_date?: string | null
          main_cta?: string | null
          medium_author_id?: string | null
          medium_integration_token?: string | null
          niche?: string | null
          notification_preferences?: Json | null
          offers?: string[]
          onboarding_completed?: boolean | null
          onboarding_step?: number | null
          org_goals?: string | null
          org_vision?: string | null
          posts_quota_monthly?: number | null
          posts_this_month?: number | null
          posts_used_this_month?: number | null
          publish_days_of_week?: number[]
          quota_reset_date?: string | null
          regions?: string[]
          require_review_before_publish?: boolean
          role?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          team_expertise?: string[]
          top_services?: string[]
          trust_assets?: string[]
          updated_at?: string
          user_id: string
          value_proposition?: string | null
          website_url?: string | null
          wordpress_app_password?: string | null
          wordpress_url?: string | null
          wordpress_username?: string | null
          wp_app_password?: string | null
          wp_app_password_enc?: string | null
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
          last_post_date?: string | null
          main_cta?: string | null
          medium_author_id?: string | null
          medium_integration_token?: string | null
          niche?: string | null
          notification_preferences?: Json | null
          offers?: string[]
          onboarding_completed?: boolean | null
          onboarding_step?: number | null
          org_goals?: string | null
          org_vision?: string | null
          posts_quota_monthly?: number | null
          posts_this_month?: number | null
          posts_used_this_month?: number | null
          publish_days_of_week?: number[]
          quota_reset_date?: string | null
          regions?: string[]
          require_review_before_publish?: boolean
          role?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          team_expertise?: string[]
          top_services?: string[]
          trust_assets?: string[]
          updated_at?: string
          user_id?: string
          value_proposition?: string | null
          website_url?: string | null
          wordpress_app_password?: string | null
          wordpress_url?: string | null
          wordpress_username?: string | null
          wp_app_password?: string | null
          wp_app_password_enc?: string | null
          wp_url?: string | null
          wp_username?: string | null
        }
        Relationships: []
      }
      publishing_logs: {
        Row: {
          created_at: string
          id: string
          message: string | null
          platform: string
          post_id: string
          response_data: Json | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          platform: string
          post_id: string
          response_data?: Json | null
          status: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          platform?: string
          post_id?: string
          response_data?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "publishing_logs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      rank_tracker_runs: {
        Row: {
          created_at: string
          id: string
          keywords_checked: number
          posts_checked: number
          user_id: string
        }
        ComputedFields: never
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
          analysis: NonNullable<Json>
          analysis_version: string | null
          created_at: string
          id: string
          keywords: string[]
          keywords_count: number | null
          niche: string
          org_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis?: NonNullable<Json>
          analysis_version?: string | null
          created_at?: string
          id?: string
          keywords?: string[]
          keywords_count?: never
          niche: string
          org_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis?: NonNullable<Json>
          analysis_version?: string | null
          created_at?: string
          id?: string
          keywords?: string[]
          keywords_count?: never
          niche?: string
          org_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "serp_analyses_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      serp_briefs: {
        Row: {
          article_type: string
          brief_json: NonNullable<Json>
          business_relevance: number
          country: string
          created_at: string
          decision: string
          decision_reason: string
          difficulty_proxy: number
          dominant_intent: string
          id: string
          language: string
          niche: string
          opportunity_score: number
          primary_keyword: string
          secondary_keywords: string[]
          serp_cluster_id: string
          serp_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          article_type?: string
          brief_json?: NonNullable<Json>
          business_relevance?: number
          country?: string
          created_at?: string
          decision?: string
          decision_reason?: string
          difficulty_proxy?: number
          dominant_intent?: string
          id?: string
          language?: string
          niche?: string
          opportunity_score?: number
          primary_keyword: string
          secondary_keywords?: string[]
          serp_cluster_id: string
          serp_date: string
          user_id: string
        }
        Update: {
          article_type?: string
          brief_json?: NonNullable<Json>
          business_relevance?: number
          country?: string
          created_at?: string
          decision?: string
          decision_reason?: string
          difficulty_proxy?: number
          dominant_intent?: string
          id?: string
          language?: string
          niche?: string
          opportunity_score?: number
          primary_keyword?: string
          secondary_keywords?: string[]
          serp_cluster_id?: string
          serp_date?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          plan: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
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
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "wordpress_sites_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      serp_analysis_stats: {
        Row: {
          avg_keywords_per_analysis: number | null
          first_analysis_date: string | null
          last_analysis_date: string | null
          total_analyses: number | null
          unique_niches: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      accept_invite: { Args: { p_token: string }; Returns: string }
      check_and_increment_quota: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      set_user_role: { Args: { p_profile_id: string; p_role: string }; Returns: undefined }
      get_invite: {
        Args: { p_token: string }
        Returns: {
          expires_at: string
          invited_email: string
          org_name: string
          role: string
        }[]
      }
      is_admin:
        | { Args: Record<PropertyKey, never>; Returns: boolean }
        | { Args: { user_id: string }; Returns: boolean }
      is_admin_role: { Args: { p_user_id: string }; Returns: boolean }
      is_org_member: {
        Args: { p_org_id: string; p_roles?: string[] }
        Returns: boolean
      }
      refresh_serp_analysis_stats: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reset_monthly_quota: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      verify_cron_secret: { Args: { p_secret: string }; Returns: boolean }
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
