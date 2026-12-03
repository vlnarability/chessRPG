# Chess RPG --- Decision Register

**Version:** 1.0\
**Status:** Confirmed design decisions\
**Purpose:** Traceability for decisions made during the ten design
phases, the 73-question consistency review, and the final retreat
clarification. This register is intentionally retained alongside the GDD
and TDD so questionnaire decisions are not lost when the documents are
revised.

## A. Battle action economy and rules

  -----------------------------------------------------------------------
  ID                      Decision                Status
  ----------------------- ----------------------- -----------------------
  BTL-01                  Separate side turn,     Confirmed
                          unit action, active     
                          ability, triggered      
                          ability, extra action,  
                          and extra move          
                          concepts.               

  BTL-02                  Standard chess is the   Confirmed
                          default action economy: 
                          one normal chess move   
                          per side turn by one    
                          eligible unit.          

  BTL-03                  A unit ordinarily       Confirmed
                          cannot move more than   
                          once per side turn.     

  BTL-04                  Abilities specify       Confirmed
                          exactly what extra      
                          permission they grant:  
                          movement, attack,       
                          general action, or      
                          another defined action. 

  BTL-05                  Extra actions may       Confirmed
                          chain; per-unit and     
                          total chain caps are    
                          configurable and        
                          balanced through        
                          testing.                

  BTL-06                  Bosses use the same     Confirmed
                          action system with      
                          configurable budgets.   

  BTL-07                  Rules use explicit      Confirmed
                          categories and          
                          priorities: additive,   
                          restrictive, override,  
                          negate, immunity.       

  BTL-08                  King safety is absolute Confirmed
                          and cannot be           
                          overridden.             

  BTL-09                  Ordinary chess legality Confirmed
                          may be overridden only  
                          by an explicit rule.    

  BTL-10                  Rule conflicts use      Confirmed
                          explicit priority       
                          values and              
                          deterministic           
                          tie-breaking.           

  BTL-11                  Trigger chains resolve  Confirmed
                          sequentially against    
                          current authoritative   
                          state.                  

  BTL-12                  Pending triggers are    Confirmed
                          revalidated immediately 
                          before activation;      
                          invalid triggers are    
                          skipped without charge  
                          consumption.            

  BTL-13                  Trigger resolution is   Confirmed
                          automatic by default;   
                          player choice only when 
                          an ability explicitly   
                          requires it.            

  BTL-14                  Both maximum chain      Confirmed
                          depth and maximum       
                          trigger activations per 
                          action are enforced;    
                          limits are tuned by     
                          testing.                

  BTL-15                  One active ability per  Confirmed
                          side/player turn        
                          globally; Rally         
                          consumes this allowance 
                          while granting defined  
                          extra actions.          

  BTL-16                  Triggered charges reset Confirmed
                          at the start of each    
                          side's turn; default    
                          one activation per      
                          trigger per turn, with  
                          upgrades able to        
                          increase it.            
  -----------------------------------------------------------------------

## B. Battle outcomes and retreat

  -----------------------------------------------------------------------
  ID                      Decision                Status
  ----------------------- ----------------------- -----------------------
  BTL-17                  Checkmate victory takes Confirmed
                          precedence over         
                          simultaneous            
                          defeat/objective        
                          conditions.             

  BTL-18                  Completing an objective Confirmed
                          on the same action that 
                          the player's King is    
                          captured results in     
                          defeat.                 

  BTL-19                  Stalemate always        Confirmed
                          produces a draw, even   
                          if an objective is      
                          incomplete.             

  BTL-20                  Objective-based         Confirmed
                          missions can be won     
                          without checkmating the 
                          enemy King.             

  BTL-21                  Use centralized result  Confirmed
                          classifications:        
                          Victory, Objective      
                          Victory, Defeat, Draw,  
                          Full Retreat, Partial   
                          Retreat, King Captured. 

  BTL-22                  Mission-specific        Confirmed
                          outcomes are metadata   
                          on standard             
                          classifications, not    
                          arbitrary new result    
                          classes.                

  BTL-23                  Partial retreat counts  Confirmed
                          as defeat for mission   
                          completion.             

  BTL-24                  Full retreat is a       Confirmed
                          separate result from    
                          defeat, with distinct   
                          consequences.           

  BTL-25                  Full retreat is         Confirmed
                          available whenever      
                          retreat rules permit,   
                          even with incomplete    
                          objectives.             

  BTL-26                  Full retreat preserves  Confirmed
                          all evacuated survivors 
                          and their equipment in  
                          every mode.             

  BTL-27                  Full retreat retains    Confirmed
                          casualties and          
                          irreversible effects    
                          that occurred before    
                          evacuation.             

  BTL-28                  Full retreat gives no   Confirmed
                          victory gold/rewards,   
                          victory Prestige, or    
                          survival XP bonus;      
                          normal non-victory XP   
                          consequences apply.     

  BTL-29                  Full retreat advances   Confirmed
                          campaign time by one    
                          day and does not        
                          complete the            
                          mission/node.           

  BTL-30                  Equipment carried by    Confirmed
                          fallen/abandoned units  
                          is not recovered on     
                          retreat; destroyed      
                          equipment remains       
                          destroyed.              

  BTL-31                  Retreated mandatory     Confirmed
                          encounters remain       
                          available; optional     
                          encounters remain       
                          unless separately       
                          governed by expiration. 

  BTL-32                  Retreated encounters    Confirmed
                          can be retried          
                          indefinitely under      
                          normal campaign rules;  
                          retry uses original     
                          configured starting     
                          state subject to        
                          legitimate campaign     
                          changes.                

  BTL-33                  Full retreat is an      Confirmed
                          escape mechanism        
                          intended to prevent     
                          avoidable game overs    
                          and avoid forcing       
                          players to spend the    
                          rest of a lost battle.  
  -----------------------------------------------------------------------

## C. Campaign day, economy, and politics

  -----------------------------------------------------------------------
  ID                      Decision                Status
  ----------------------- ----------------------- -----------------------
  CMP-01                  Use the 12-step         Confirmed
                          Campaign Day Processor  
                          defined in the GDD/TDD. 

  CMP-02                  Construction benefits   Confirmed
                          begin the day after     
                          completion.             

  CMP-03                  Encounter nodes spawn   Confirmed
                          before random events.   

  CMP-04                  Every eligible unlocked Confirmed
                          region/system processes 
                          globally on day         
                          advancement; locked     
                          regions do not roll     
                          encounter nodes.        

  CMP-05                  Action effects commit   Confirmed
                          before the global day   
                          processor runs.         

  CMP-06                  Financial and           Confirmed
                          regional/political      
                          instability are         
                          separate state machines 
                          with defined modifiers. 

  CMP-07                  Positive budget         Confirmed
                          immediately resets      
                          deficit streak;         
                          existing                
                          instability/events      
                          recover independently.  

  CMP-08                  Financial state uses    Confirmed
                          explicit states plus    
                          numerical severity.     

  CMP-09                  Rebellion risk may      Confirmed
                          continue at a reduced   
                          rate when budget is     
                          positive but            
                          sufficiently severe     
                          political unrest        
                          remains.                

  CMP-10                  Personal gold, loans,   Confirmed
                          and building sales all  
                          affect budget but have  
                          different costs and     
                          consequences.           

  CMP-11                  Loans have principal,   Confirmed
                          deadline, total         
                          repayment, and          
                          term-based              
                          fixed-percentage        
                          interest.               

  CMP-12                  Early repayment reduces Confirmed
                          cost and proportionally 
                          returns some            
                          Prestige/Reputation,    
                          never all.              

  CMP-13                  Multiple simultaneous   Confirmed
                          loans are allowed       
                          within lender-specific  
                          limits and an overall   
                          debt ceiling.           

  CMP-14                  Regular mode permits    Confirmed
                          repeated                
                          overthrow/recovery      
                          attempts with           
                          escalating penalties.   

  CMP-15                  Overthrow ends          Confirmed
                          Semi/Permadeath         
                          generation immediately. 

  CMP-16                  Rebellion leader defeat Confirmed
                          and correction of       
                          underlying              
                          finances/instability    
                          are both required to    
                          restore control.        
  -----------------------------------------------------------------------

## D. Persistence and AI

  -------------------------------------------------------------------------------------------
  ID                      Decision                                    Status
  ----------------------- ------------------------------------------- -----------------------
  TEC-01                  Irreversible events are persisted           Confirmed
                          immediately through durable transaction     
                          records.                                    

  TEC-02                  Permadeath uses one active save plus        Confirmed
                          protected recovery/transaction records, not 
                          ordinary rollback backups.                  

  TEC-03                  External manual save copying is not         Confirmed
                          prevented; anti-cheat is not a design goal. 

  TEC-04                  Battle crash recovery restores last valid   Confirmed
                          checkpoint while preserving committed       
                          irreversible outcomes.                      

  TEC-05                  All modes share save schema and migration   Confirmed
                          framework.                                  

  TEC-06                  Regular/Semi support five retained backups; Confirmed
                          Permadeath recovery cannot reverse          
                          committed events.                           

  TEC-07                  Incompatible saves are preserved untouched  Confirmed
                          and reported.                               

  TEC-08                  Steam Cloud conflicts prompt explicit user  Confirmed
                          choice with timestamp/version information.  

  TEC-09                  AI feasibility proof of concept is          Confirmed
                          mandatory and the first technical           
                          milestone.                                  

  TEC-10                  If existing engine adaptation is            Confirmed
                          unsuitable, build custom minimax/alpha-beta 
                          search with configurable evaluation.        

  TEC-11                  Difficulty uses                             Confirmed
                          search/time/candidate/evaluation/planning   
                          rather than scripted random blunders.       

  TEC-12                  Same battle state, seed, and difficulty     Confirmed
                          profile produce deterministic AI decisions. 

  TEC-13                  Web and Godot share core rules/content      Confirmed
                          definitions wherever possible.              

  TEC-14                  Web demo differences are                    Confirmed
                          configuration-driven; web saves migrate     
                          when schema/content are compatible.         

  TEC-15                  Experimental features and incompatible save Confirmed
                          versions are explicitly identified.         
  -------------------------------------------------------------------------------------------

## E. Content, custom campaigns, and tooling

  -----------------------------------------------------------------------
  ID                      Decision                Status
  ----------------------- ----------------------- -----------------------
  CNT-01                  Validator uses          Confirmed
                          dependency graph and    
                          campaign simulation in  
                          addition to static      
                          reference checks.       

  CNT-02                  Unique characters       Confirmed
                          require fallback        
                          behavior or explicit    
                          missable-content        
                          declarations where      
                          later content depends   
                          on them.                

  CNT-03                  Mandatory progression   Confirmed
                          is checked across       
                          supported choices,      
                          deaths, political       
                          outcomes, and missed    
                          optional content.       

  CNT-04                  Optional content may be Confirmed
                          permanently missable if 
                          declared and mandatory  
                          progression remains     
                          viable.                 

  CNT-05                  Unique character        Confirmed
                          fallbacks are declared  
                          for required later      
                          content.                

  CNT-06                  Optional character      Confirmed
                          content can simply be   
                          removed when            
                          unavailable;            
                          replacement is not      
                          mandatory.              

  CNT-07                  Unique rewards remain   Confirmed
                          tied to original        
                          characters unless a     
                          mission explicitly      
                          defines an alternative. 

  CNT-08                  Custom campaigns use    Confirmed
                          versioned structured    
                          data and supported      
                          effects; no arbitrary   
                          executable code.        

  CNT-09                  Custom campaigns can    Confirmed
                          define supported        
                          difficulty,             
                          progression, length,    
                          region order, and       
                          victory conditions.     

  CNT-10                  Invalid custom          Confirmed
                          campaigns are rejected  
                          with detailed           
                          validation reports; no  
                          partial silent load.    

  CNT-11                  CLI validation/batch    Confirmed
                          tools are part of       
                          development from the    
                          beginning.              

  CNT-12                  Player-facing editor is Confirmed
                          deferred until after    
                          initial Steam Early     
                          Access; architecture    
                          supports it from the    
                          beginning.              

  CNT-13                  Editor supports         Confirmed
                          complete campaign       
                          package import/export,  
                          including assets and    
                          metadata.               

  CNT-14                  Local packages load     Confirmed
                          from `/customCampaign`  
                          and appear in an        
                          in-game campaign        
                          selection screen.       
  -----------------------------------------------------------------------

## F. Release and reproducibility

  -----------------------------------------------------------------------
  ID                      Decision                Status
  ----------------------- ----------------------- -----------------------
  REL-01                  Early Access requires   Confirmed
                          polished Regions 1--2   
                          and functional core     
                          systems, not merely a   
                          successful port.        

  REL-02                  Early Access requires   Confirmed
                          all three campaign      
                          modes, core chess/RPG,  
                          economy/kingdom,        
                          save/recovery, AI       
                          difficulty,             
                          accessibility, passing  
                          tests, no Critical/core 
                          High bugs, and no       
                          mandatory softlocks.    

  REL-03                  Early Access includes a Confirmed
                          complete opening story  
                          arc with a meaningful   
                          stopping point.         

  REL-04                  Campaign continuity     Confirmed
                          across updates is       
                          preserved where         
                          migration is feasible.  

  REL-05                  Public roadmap and      Confirmed
                          known-issues list are   
                          available from Early    
                          Access launch.          

  REL-06                  Each feature has        Confirmed
                          exactly one primary     
                          classification plus     
                          optional                
                          dependency/milestone    
                          tags.                   

  REL-07                  Editor, CLI, custom     Confirmed
                          campaigns, and modding  
                          are classified          
                          separately.             

  REL-08                  Steam Workshop is       Confirmed
                          Stretch initially;      
                          local import comes      
                          first.                  

  REL-09                  Multiplayer is          Confirmed
                          Stretch/future; no      
                          initial multiplayer     
                          implementation.         

  REL-10                  Campaign has persistent Confirmed
                          seed and independent    
                          RNG streams for domains 
                          such as encounters,     
                          events, recruitment,    
                          traits, loot, and AI.   

  REL-11                  Battle RNG is separate  Confirmed
                          from campaign RNG.      

  REL-12                  Seeds are available in  Confirmed
                          debug tools/diagnostic  
                          exports, not            
                          necessarily normal UI.  

  REL-13                  Simulation failures     Confirmed
                          record seed, battle     
                          seed, difficulty, game  
                          version, and relevant   
                          configuration/state for 
                          exact reproduction.     
  -----------------------------------------------------------------------

## G. Additional phase decisions retained in GDD/TDD

The following decisions were resolved in earlier design phases and are
incorporated into the main documents:

-   Ten playable regions; one major boss per region; required and
    optional miniboss structure; regional factions and combat
    philosophies.
-   Campaign map, node types, fog/scouting, hidden paths, revisit
    behavior, random encounter nodes, node timers, random events, and
    journal behavior.
-   Three campaign modes and their roster/deployment/loss rules.
-   Level 1--20 progression, Level 10 specialization, Level 20 mastery,
    Pawn specializations, trait behavior, ability slots,
    active/triggered/passive ability semantics, statuses, and equipment
    consequences.
-   Alignment, per-kingdom Reputation, Prestige scoring, political
    outcomes, reversibility, regional instability, prosperity,
    investments, taxation, buildings, Keep branches, construction
    queues, loans, financial crisis, rebellion, and overthrow.
-   Story premise, Dethroner, empire, poisoned father, opening coup,
    childhood Knight, original Pawn/Queen, substitute Queen, romance
    restriction, fallback dialogue, and character-death consequences.
-   UI presentation, battle HUD, Assist Mode, campaign map previews,
    roster/kingdom/dialogue/journal UI, accessibility, keyboard support,
    reduced motion, Steam Deck readability, save UI, battle results, and
    tutorial.
-   Testing strategy, severity levels, release blockers,
    fixed-seed/randomized simulation, regression library, Definition of
    Done, debug controls, diagnostic exports, opt-in telemetry,
    localization readiness, and release documentation.
-   Web prototype scope: Regions 1--2, Level 10 cap, shared JSON,
    feature flags, hosted demo/sandbox, and incremental Godot migration.
-   Full Steam scope: ten regions, story/endings, postgame, premium
    model, offline single-player, Steam Deck, and optional voice hooks.
-   GitHub solo workflow, docs structure, small commits, branches for
    larger work, tests before merge, and issue/milestone/release-note
    practices.

## H. Numerical tuning intentionally unresolved

These were not answered as fixed values and must remain tunable: -
Extra-action and trigger-chain caps. - Encounter spawn probabilities and
rarity weights. - Financial instability severity/recovery curves. - Loan
rates, terms, and exact Prestige/Reputation formulas. - Rebellion
probability curves. - AI engine/search parameters and performance
budgets. - Economy, XP, rewards, and building balance coefficients. -
Any values explicitly described as illustrative examples in earlier
design phases.
