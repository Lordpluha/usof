import { ROUTES } from "@app/routes";
import { Button } from "@shared/ui";
import { useNavigate } from "react-router";

export const NotFound = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-primary">404</h1>
          <div className="mx-auto h-1 w-24 bg-primary"></div>
        </div>

        <h2 className="mb-4 text-3xl font-semibold text-foreground">
          Page Not Found
        </h2>

        <p className="mb-8 text-lg text-muted-foreground">
          Oops! The page you're looking for doesn't exist.
          It might have been moved, deleted, or you entered the wrong URL.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            onClick={handleGoHome}
            className="w-full sm:w-auto"
            size="lg"
          >
            Go to Home
          </Button>
          <Button
            onClick={handleGoBack}
            variant="outline"
            className="w-full sm:w-auto"
            size="lg"
          >
            Go Back
          </Button>
        </div>

        <div className="mt-12 text-sm text-muted-foreground">
          <p>Lost? Here are some helpful links:</p>
          <div className="mt-2 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/posts')}
              className="text-primary hover:underline"
            >
              Browse Posts
            </button>
            <button
              onClick={() => navigate(ROUTES.AUTH.LOGIN)}
              className="text-primary hover:underline"
            >
              Login
            </button>
            <button
              onClick={() => navigate('/posts/new')}
              className="text-primary hover:underline"
            >
              Create Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};