import type { Authored } from '../author';

/** The live-coding hour: a small Spring Boot service from scratch. */
export const SPRING_LIVE: Authored[] = [
  {
    id: 'spring-65',
    title: 'Live Round: Build a Small REST Service in 45 Minutes',
    difficulty: 'Solid',
    tags: ['Spring Boot', 'Live coding'],
    scenario:
      'Shared screen, empty Spring Boot project: “Build an endpoint to create and fetch employees, with a department, salary > 0, unique e-mail. H2 is fine. Talk while you type.”',
    question: 'In which order do you build it, and what do they pay attention to?',
    points: [
      'Ask two questions, then build a thin path from the controller to the database that runs after ten minutes.',
      'Layers: record for the request with validation, service with the transaction, repository. Never expose the entity.',
      'Errors on purpose: 400 for wrong input, 404 if missing, 409 for a duplicate e-mail, in one `@RestControllerAdvice`.',
      'One test per important rule. Say aloud what you leave out because of the time.',
    ],
    answer: `### Order
1. Entity + repository (3 min)
2. Request and response records with validation (3 min)
3. Service, controller: \`POST\` and \`GET\` **running** (10 min)
4. Errors (7 min)
5. Tests (10 min)
6. Extras: list with pages, department filter

\`\`\`java
record NewEmployee(@NotBlank String name, @Email @NotBlank String email,
                   @Positive BigDecimal salary, @NotBlank String department) {}

@RestController @RequestMapping("/employees")
class EmployeeController {
    private final EmployeeService service;
    EmployeeController(EmployeeService service) { this.service = service; }

    @PostMapping
    ResponseEntity<EmployeeView> create(@Valid @RequestBody NewEmployee e) {
        EmployeeView v = service.create(e);
        return ResponseEntity.created(URI.create("/employees/" + v.id())).body(v);
    }
    @GetMapping("/{id}") EmployeeView get(@PathVariable long id) { return service.get(id); }
}
\`\`\`
### Unique e-mail
\`\`\`java
@Column(nullable = false, unique = true) private String email;

@ExceptionHandler(DataIntegrityViolationException.class)
ProblemDetail duplicate(DataIntegrityViolationException e) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "E-mail already exists");
}
\`\`\`
- \`existsByEmail\` first gives a nice message. The unique index in the database is what is **certain**, with two requests at once.

### Test
\`\`\`java
@WebMvcTest(EmployeeController.class)
class EmployeeControllerTest {
    @Autowired MockMvc mvc; @MockitoBean EmployeeService service;
    @Test void refusesNegativeSalary() throws Exception {
        mvc.perform(post("/employees").contentType(APPLICATION_JSON)
            .content("""
                {"name":"Asha","email":"a@b.in","salary":-1,"department":"IT"}"""))
           .andExpect(status().isBadRequest());
    }
}
\`\`\`
### What they often add
- “Second highest salary per department”, “update with PUT and PATCH”, “list with pages”, “what if two people change it at once?” (\`@Version\`).`,
    pitfalls: [
      '25 minutes of packages and configuration before anything runs.',
      'Field injection, `Optional.get()` without checking, and `catch (Exception e)` in the controller.',
    ],
    followUps: [
      ['`@Valid` doesn’t work: why?', 'Usually `spring-boot-starter-validation` is missing, or `@Valid` isn’t in front of the parameter. For lists and nested objects the inner field needs it as well.'],
      ['Why a record and not the entity in the response?', 'Otherwise each column becomes public, lazy fields cause errors or many queries, and a rename in the database breaks the clients.'],
    ],
    why: 'Service companies and banks have used this round instead of puzzles for some years. Calm, visible steps matter more than completeness.',
  },
];
