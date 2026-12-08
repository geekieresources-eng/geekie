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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      api_rate_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start?: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      applications: {
        Row: {
          cover_letter: string | null
          created_at: string
          cv_url: string | null
          email: string
          full_name: string
          id: string
          job_id: string | null
          job_title: string | null
          phone: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          cover_letter?: string | null
          created_at?: string
          cv_url?: string | null
          email: string
          full_name: string
          id?: string
          job_id?: string | null
          job_title?: string | null
          phone?: string | null
          status?: string
        }
        Update: {
          cover_letter?: string | null
          created_at?: string
          cv_url?: string | null
          email?: string
          full_name?: string
          id?: string
          job_id?: string | null
          job_title?: string | null
          phone?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          category: string
          content: string
          created_at: string
          excerpt: string | null
          hero_image_url: string | null
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          content: string
          created_at?: string
          excerpt?: string | null
          hero_image_url?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          excerpt?: string | null
          hero_image_url?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_feedback: {
        Row: {
          answer: string | null
          conversation_id: string | null
          correction: string | null
          created_at: string
          id: string
          knowledge_topics: string[]
          message_id: string | null
          question: string | null
          rating: number
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          conversation_id?: string | null
          correction?: string | null
          created_at?: string
          id?: string
          knowledge_topics?: string[]
          message_id?: string | null
          question?: string | null
          rating: number
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          answer?: string | null
          conversation_id?: string | null
          correction?: string | null
          created_at?: string
          id?: string
          knowledge_topics?: string[]
          message_id?: string | null
          question?: string | null
          rating?: number
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_feedback_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_feedback_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          knowledge_topics: string[]
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          knowledge_topics?: string[]
          role: string
          user_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          knowledge_topics?: string[]
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_knowledge: {
        Row: {
          content: string
          created_at: string
          id: string
          tags: string[]
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          tags?: string[]
          topic: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          tags?: string[]
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          organisation: string | null
          status: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          organisation?: string | null
          status?: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          organisation?: string | null
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      course_registrations: {
        Row: {
          city: string | null
          course_slug: string
          course_title: string
          created_at: string
          email: string
          full_name: string
          id: string
          motivation: string | null
          phone: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          course_slug: string
          course_title: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          motivation?: string | null
          phone?: string | null
          status?: string
        }
        Update: {
          city?: string | null
          course_slug?: string
          course_title?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          motivation?: string | null
          phone?: string | null
          status?: string
        }
        Relationships: []
      }
      demo_leads: {
        Row: {
          created_at: string
          cta_type: string
          email: string
          full_name: string
          id: string
          institution_size: string | null
          last_contacted_at: string | null
          message: string | null
          module_slug: string
          module_title: string
          organisation: string
          phone: string | null
          preferred_slot: string | null
          role: string | null
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cta_type?: string
          email: string
          full_name: string
          id?: string
          institution_size?: string | null
          last_contacted_at?: string | null
          message?: string | null
          module_slug?: string
          module_title?: string
          organisation: string
          phone?: string | null
          preferred_slot?: string | null
          role?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta_type?: string
          email?: string
          full_name?: string
          id?: string
          institution_size?: string | null
          last_contacted_at?: string | null
          message?: string | null
          module_slug?: string
          module_title?: string
          organisation?: string
          phone?: string | null
          preferred_slot?: string | null
          role?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      featured_programmes: {
        Row: {
          created_at: string
          cta_label: string | null
          description: string | null
          end_date: string | null
          flyer_url: string | null
          id: string
          is_active: boolean
          sort_order: number
          start_date: string | null
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cta_label?: string | null
          description?: string | null
          end_date?: string | null
          flyer_url?: string | null
          id?: string
          is_active?: boolean
          sort_order?: number
          start_date?: string | null
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta_label?: string | null
          description?: string | null
          end_date?: string | null
          flyer_url?: string | null
          id?: string
          is_active?: boolean
          sort_order?: number
          start_date?: string | null
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      finance_accounts: {
        Row: {
          code: string
          created_at: string
          id: string
          is_cash: boolean
          kind: string
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_cash?: boolean
          kind: string
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_cash?: boolean
          kind?: string
          name?: string
        }
        Relationships: []
      }
      finance_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after_data: Json | null
          before_data: Json | null
          created_at: string
          entity: string
          id: string
          record_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          entity: string
          id?: string
          record_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          entity?: string
          id?: string
          record_id?: string
        }
        Relationships: []
      }
      finance_bank_profiles: {
        Row: {
          account_name: string
          account_number: string
          bank_name: string
          id: string
          updated_at: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_name: string
          account_number: string
          bank_name: string
          id?: string
          updated_at?: string
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          account_name?: string
          account_number?: string
          bank_name?: string
          id?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      finance_company_profile: {
        Row: {
          annual_receipts_band: string
          annual_receipts_upper_bound: number | null
          fixed_assets: number | null
          id: boolean
          paye_state: string | null
          payment_service: string
          payout_enabled: boolean
          payout_provider: string
          rc_number: string | null
          registered_address: string | null
          tax_exemption_reviewed: boolean
          tax_id: string | null
          tax_office: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          annual_receipts_band?: string
          annual_receipts_upper_bound?: number | null
          fixed_assets?: number | null
          id?: boolean
          paye_state?: string | null
          payment_service?: string
          payout_enabled?: boolean
          payout_provider?: string
          rc_number?: string | null
          registered_address?: string | null
          tax_exemption_reviewed?: boolean
          tax_id?: string | null
          tax_office?: string | null
          updated_at?: string
        }
        Update: {
          annual_receipts_band?: string
          annual_receipts_upper_bound?: number | null
          fixed_assets?: number | null
          id?: boolean
          paye_state?: string | null
          payment_service?: string
          payout_enabled?: boolean
          payout_provider?: string
          rc_number?: string | null
          registered_address?: string | null
          tax_exemption_reviewed?: boolean
          tax_id?: string | null
          tax_office?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      finance_employees: {
        Row: {
          active: boolean
          annual_rent: number
          basic: number
          created_at: string
          email: string
          full_name: string
          housing: number
          id: string
          nhf_enabled: boolean
          paye_state: string
          pension_enabled: boolean
          transport: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          annual_rent?: number
          basic: number
          created_at?: string
          email: string
          full_name: string
          housing?: number
          id?: string
          nhf_enabled?: boolean
          paye_state: string
          pension_enabled?: boolean
          transport?: number
          user_id?: string | null
        }
        Update: {
          active?: boolean
          annual_rent?: number
          basic?: number
          created_at?: string
          email?: string
          full_name?: string
          housing?: number
          id?: string
          nhf_enabled?: boolean
          paye_state?: string
          pension_enabled?: boolean
          transport?: number
          user_id?: string | null
        }
        Relationships: []
      }
      finance_fixed_assets: {
        Row: {
          acquisition_date: string
          annual_allowance_rate: number
          asset_tag: string
          category: string
          cost: number
          created_at: string
          created_by: string
          id: string
          in_service_date: string
          initial_allowance_rate: number
          name: string
          notes: string
          residual_value: number
          tax_treatment: string
          updated_at: string
          useful_life_months: number
        }
        ComputedFields: never
        Insert: {
          acquisition_date: string
          annual_allowance_rate?: number
          asset_tag: string
          category: string
          cost: number
          created_at?: string
          created_by?: string
          id?: string
          in_service_date: string
          initial_allowance_rate?: number
          name: string
          notes?: string
          residual_value?: number
          tax_treatment?: string
          updated_at?: string
          useful_life_months: number
        }
        Update: {
          acquisition_date?: string
          annual_allowance_rate?: number
          asset_tag?: string
          category?: string
          cost?: number
          created_at?: string
          created_by?: string
          id?: string
          in_service_date?: string
          initial_allowance_rate?: number
          name?: string
          notes?: string
          residual_value?: number
          tax_treatment?: string
          updated_at?: string
          useful_life_months?: number
        }
        Relationships: []
      }
      finance_inventory: {
        Row: {
          created_at: string
          id: string
          name: string
          quantity: number
          reorder_level: number
          sku: string
          unit_cost: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          quantity?: number
          reorder_level?: number
          sku: string
          unit_cost?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          quantity?: number
          reorder_level?: number
          sku?: string
          unit_cost?: number
        }
        Relationships: []
      }
      finance_invoices: {
        Row: {
          created_at: string
          customer: string
          customer_email: string
          description: string
          due_date: string
          id: string
          invoice_number: string
          issue_date: string
          issued_journal_id: string | null
          payment_journal_id: string | null
          status: string
          subtotal: number
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer: string
          customer_email?: string
          description: string
          due_date: string
          id?: string
          invoice_number: string
          issue_date: string
          issued_journal_id?: string | null
          payment_journal_id?: string | null
          status?: string
          subtotal: number
          vat_rate?: number
        }
        Update: {
          created_at?: string
          customer?: string
          customer_email?: string
          description?: string
          due_date?: string
          id?: string
          invoice_number?: string
          issue_date?: string
          issued_journal_id?: string | null
          payment_journal_id?: string | null
          status?: string
          subtotal?: number
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "finance_invoices_issued_journal_id_fkey"
            columns: ["issued_journal_id"]
            isOneToOne: false
            referencedRelation: "finance_journals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_invoices_payment_journal_id_fkey"
            columns: ["payment_journal_id"]
            isOneToOne: false
            referencedRelation: "finance_journals"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_journal_lines: {
        Row: {
          account_id: string
          credit: number
          debit: number
          id: string
          journal_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          credit?: number
          debit?: number
          id?: string
          journal_id: string
        }
        Update: {
          account_id?: string
          credit?: number
          debit?: number
          id?: string
          journal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "finance_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_journal_lines_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "finance_journals"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_journals: {
        Row: {
          cash_category: string
          created_at: string
          created_by: string
          description: string
          entry_date: string
          id: string
          reference: string
        }
        ComputedFields: never
        Insert: {
          cash_category?: string
          created_at?: string
          created_by: string
          description: string
          entry_date: string
          id?: string
          reference: string
        }
        Update: {
          cash_category?: string
          created_at?: string
          created_by?: string
          description?: string
          entry_date?: string
          id?: string
          reference?: string
        }
        Relationships: []
      }
      finance_notes: {
        Row: {
          body: string
          created_at: string
          id: string
          period: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          period: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          period?: string
          title?: string
        }
        Relationships: []
      }
      finance_payout_requests: {
        Row: {
          approved_by: string | null
          created_at: string
          failure_reason: string | null
          id: string
          payroll_run_id: string
          provider: string
          provider_reference: string | null
          requested_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          created_at?: string
          failure_reason?: string | null
          id?: string
          payroll_run_id: string
          provider: string
          provider_reference?: string | null
          requested_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          failure_reason?: string | null
          id?: string
          payroll_run_id?: string
          provider?: string
          provider_reference?: string | null
          requested_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_payout_requests_payroll_run_id_fkey"
            columns: ["payroll_run_id"]
            isOneToOne: true
            referencedRelation: "finance_payroll_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_payroll_runs: {
        Row: {
          approved_by: string | null
          created_at: string
          employees: NonNullable<Json>
          employer_cost: number
          gross: number
          id: string
          journal_id: string | null
          net: number
          paid_at: string | null
          payment_provider: string
          payment_reference: string | null
          payment_status: string
          period: string
          status: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          created_at?: string
          employees: NonNullable<Json>
          employer_cost: number
          gross: number
          id?: string
          journal_id?: string | null
          net: number
          paid_at?: string | null
          payment_provider?: string
          payment_reference?: string | null
          payment_status?: string
          period: string
          status?: string
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          employees?: NonNullable<Json>
          employer_cost?: number
          gross?: number
          id?: string
          journal_id?: string | null
          net?: number
          paid_at?: string | null
          payment_provider?: string
          payment_reference?: string | null
          payment_status?: string
          period?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_payroll_runs_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "finance_journals"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_tax_computations: {
        Row: {
          accountant_name: string
          accountant_reference: string
          created_at: string
          created_by: string
          id: string
          input: NonNullable<Json>
          period: string
          result: NonNullable<Json>
          review_notes: string
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          rule_version: string
          tax_type: string
        }
        ComputedFields: never
        Insert: {
          accountant_name?: string
          accountant_reference?: string
          created_at?: string
          created_by: string
          id?: string
          input: NonNullable<Json>
          period: string
          result: NonNullable<Json>
          review_notes?: string
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          rule_version: string
          tax_type: string
        }
        Update: {
          accountant_name?: string
          accountant_reference?: string
          created_at?: string
          created_by?: string
          id?: string
          input?: NonNullable<Json>
          period?: string
          result?: NonNullable<Json>
          review_notes?: string
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          rule_version?: string
          tax_type?: string
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          image_url: string
          is_published: boolean
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url: string
          is_published?: boolean
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string
          is_published?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      innovation_milestones: {
        Row: {
          created_at: string
          detail: string
          id: string
          is_published: boolean
          module_slug: string | null
          sort_order: number
          title: string
          updated_at: string
          year: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string
          id?: string
          is_published?: boolean
          module_slug?: string | null
          sort_order?: number
          title: string
          updated_at?: string
          year: string
        }
        Update: {
          created_at?: string
          detail?: string
          id?: string
          is_published?: boolean
          module_slug?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          year?: string
        }
        Relationships: []
      }
      innovation_section: {
        Row: {
          background_image_url: string | null
          body: string
          created_at: string
          cta_primary_href: string
          cta_primary_label: string
          cta_secondary_href: string
          cta_secondary_label: string
          eyebrow: string
          heading: string
          heading_highlight: string
          id: string
          is_active: boolean
          placement: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          background_image_url?: string | null
          body?: string
          created_at?: string
          cta_primary_href?: string
          cta_primary_label?: string
          cta_secondary_href?: string
          cta_secondary_label?: string
          eyebrow?: string
          heading?: string
          heading_highlight?: string
          id?: string
          is_active?: boolean
          placement?: string
          updated_at?: string
        }
        Update: {
          background_image_url?: string | null
          body?: string
          created_at?: string
          cta_primary_href?: string
          cta_primary_label?: string
          cta_secondary_href?: string
          cta_secondary_label?: string
          eyebrow?: string
          heading?: string
          heading_highlight?: string
          id?: string
          is_active?: boolean
          placement?: string
          updated_at?: string
        }
        Relationships: []
      }
      job_postings: {
        Row: {
          created_at: string
          description: string | null
          employment_type: string | null
          id: string
          is_published: boolean
          location: string | null
          requirements: string | null
          slug: string
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          employment_type?: string | null
          id?: string
          is_published?: boolean
          location?: string | null
          requirements?: string | null
          slug: string
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          employment_type?: string | null
          id?: string
          is_published?: boolean
          location?: string | null
          requirements?: string | null
          slug?: string
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      notification_triage: {
        Row: {
          created_at: string
          id: string
          item_key: string
          kind: string
          note: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_key: string
          kind: string
          note?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          item_key?: string
          kind?: string
          note?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          organization: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          organization?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          organization?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      programme_registrations: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          programme_id: string | null
          programme_title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          programme_id?: string | null
          programme_title: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          programme_id?: string | null
          programme_title?: string
        }
        Relationships: [
          {
            foreignKeyName: "programme_registrations_programme_id_fkey"
            columns: ["programme_id"]
            isOneToOne: false
            referencedRelation: "featured_programmes"
            referencedColumns: ["id"]
          },
        ]
      }
      publications: {
        Row: {
          abstract: string
          created_at: string
          id: string
          is_published: boolean
          kind: string
          slug: string
          sort_order: number
          status: string
          themes: string[]
          title: string
          updated_at: string
          url: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          abstract?: string
          created_at?: string
          id?: string
          is_published?: boolean
          kind?: string
          slug: string
          sort_order?: number
          status?: string
          themes?: string[]
          title: string
          updated_at?: string
          url?: string | null
          year?: number
        }
        Update: {
          abstract?: string
          created_at?: string
          id?: string
          is_published?: boolean
          kind?: string
          slug?: string
          sort_order?: number
          status?: string
          themes?: string[]
          title?: string
          updated_at?: string
          url?: string | null
          year?: number
        }
        Relationships: []
      }
      section_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          label: string | null
          module_slug: string | null
          path: string | null
          section: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          label?: string | null
          module_slug?: string | null
          path?: string | null
          section: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          label?: string | null
          module_slug?: string | null
          path?: string | null
          section?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          avatar_url: string | null
          created_at: string
          group_name: string
          id: string
          is_published: boolean
          name: string
          quote: string
          rating: number
          role: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          group_name?: string
          id?: string
          is_published?: boolean
          name: string
          quote: string
          rating?: number
          role?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          group_name?: string
          id?: string
          is_published?: boolean
          name?: string
          quote?: string
          rating?: number
          role?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_and_increment_rate_limit: {
        Args: { _key: string; _limit: number; _window_seconds: number }
        Returns: boolean
      }
      finance_approve_payout: {
        Args: { p_request_id: string }
        Returns: string
      }
      finance_approve_payroll: { Args: { p_id: string }; Returns: string }
      finance_cashflow: {
        Args: { p_from: string; p_to: string }
        Returns: {
          amount: number
          category: string
        }[]
      }
      finance_invoice_action: {
        Args: { p_action: string; p_id: string }
        Returns: string
      }
      finance_post_journal: {
        Args: {
          p_category: string
          p_date: string
          p_description: string
          p_lines: Json
          p_reference: string
        }
        Returns: string
      }
      finance_request_payout: {
        Args: { p_payroll_run_id: string }
        Returns: string
      }
      finance_review_tax: {
        Args: {
          p_accountant_name?: string
          p_accountant_reference?: string
          p_id: string
          p_notes?: string
          p_status: string
        }
        Returns: string
      }
      finance_trial_balance: {
        Args: { p_from: string; p_to: string }
        Returns: {
          code: string
          credit: number
          debit: number
          id: string
          is_cash: boolean
          kind: string
          name: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "editor" | "applicant" | "user"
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
  public: {
    Enums: {
      app_role: ["admin", "editor", "applicant", "user"],
    },
  },
} as const
